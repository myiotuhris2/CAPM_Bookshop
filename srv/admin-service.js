const cds = require('@sap/cds');

module.exports = class AdminService extends cds.ApplicationService {
  init() {
    const { Books, StockMovements } = this.entities;

    // ── Auto-increment ID for draft Books ──────────────────
    this.before('NEW', 'Books.drafts', async (req) => {
      if (req.data.ID) return;
      const { ID: id1 } = await SELECT.one.from(Books).columns('max(ID) as ID');
      const { ID: id2 } = await SELECT.one.from(Books.drafts).columns('max(ID) as ID');
      req.data.ID = Math.max(id1 || 0, id2 || 0) + 1;
    });

    // ── Validations before CREATE/UPDATE Books ──────────────
    this.before(['CREATE', 'UPDATE'], 'Books', async (req) => {

      // stock cannot be negative
      if (req.data.stock !== undefined && req.data.stock < 0)
        return req.error(400, `Stock cannot be negative. Provided: ${req.data.stock}`);

      // price cannot be negative
      if (req.data.price !== undefined && req.data.price < 0)
        return req.error(400, `Price cannot be negative. Provided: ${req.data.price}`);

      // title is mandatory
      if (req.data.title !== undefined && !req.data.title.trim())
        return req.error(400, 'Title cannot be empty');

    });

    // ── Add Stock action ────────────────────────────────────
    this.on('addStock', async (req) => {
      const { book, quantity, reason } = req.data;

      // ── quantity validations
      if (quantity === undefined || quantity === null)
        return req.error(400, 'Quantity is required');

      if (!Number.isInteger(quantity))
        return req.error(400, 'Quantity must be a whole number');

      if (quantity <= 0)
        return req.error(400, `Quantity must be greater than 0. Provided: ${quantity}`);

      if (quantity > 10000)
        return req.error(400, `Quantity too large. Maximum allowed per operation: 10000. Provided: ${quantity}`);

      // ── book validations
      if (!book)
        return req.error(400, 'Book ID is required');

      const oBook = await SELECT.one.from(Books).where({ ID: book });

      if (!oBook)
        return req.error(404, `Book with ID ${book} not found`);

      const previousStock = oBook.stock || 0;
      const newStock = previousStock + quantity;

      // ── overflow check
      if (newStock > 999999)
        return req.error(400, `Stock would exceed maximum limit of 999999. Current: ${previousStock}, Adding: ${quantity}`);

      // ── update stock
      await UPDATE(Books)
        .set({ stock: newStock })
        .where({ ID: book });

      // ── log movement
      await INSERT.into(StockMovements).entries({
        ID           : cds.utils.uuid(),
        book_ID      : book,
        movementType : 'ADD',
        quantity     : quantity,
        reason       : reason || 'Manual stock addition',
        previousStock: previousStock,
        newStock     : newStock
      });

      console.log(`Stock added — Book: ${book} | ${previousStock} → ${newStock}`);
      return { stock: newStock };
    });

    // ── Remove Stock action ─────────────────────────────────
    this.on('removeStock', async (req) => {
      const { book, quantity, reason } = req.data;

      // ── quantity validations
      if (quantity === undefined || quantity === null)
        return req.error(400, 'Quantity is required');

      if (!Number.isInteger(quantity))
        return req.error(400, 'Quantity must be a whole number');

      if (quantity <= 0)
        return req.error(400, `Quantity must be greater than 0. Provided: ${quantity}`);

      if (quantity > 10000)
        return req.error(400, `Quantity too large. Maximum allowed per operation: 10000. Provided: ${quantity}`);

      // ── book validations
      if (!book)
        return req.error(400, 'Book ID is required');

      const oBook = await SELECT.one.from(Books).where({ ID: book });

      if (!oBook)
        return req.error(404, `Book with ID ${book} not found`);

      const previousStock = oBook.stock || 0;

      // ── insufficient stock check
      if (quantity > previousStock)
        return req.error(400, 
          `Insufficient stock. Available: ${previousStock}, Requested: ${quantity}`);

      // ── prevent negative stock
      const newStock = previousStock - quantity;
      if (newStock < 0)
        return req.error(400, 
          `Operation would result in negative stock. Current: ${previousStock}, Removing: ${quantity}`);

      // ── update stock
      await UPDATE(Books)
        .set({ stock: newStock })
        .where({ ID: book });

      // ── log movement
      await INSERT.into(StockMovements).entries({
        ID           : cds.utils.uuid(),
        book_ID      : book,
        movementType : 'REMOVE',
        quantity     : quantity,
        reason       : reason || 'Manual stock removal',
        previousStock: previousStock,
        newStock     : newStock
      });

      console.log(`Stock removed — Book: ${book} | ${previousStock} → ${newStock}`);
      return { stock: newStock };
    });

    // ── submitOrder action ──────────────────────────────────
    this.on('submitOrder', async (req) => {
      const { book, quantity } = req.data;

      // ── quantity validations
      if (quantity === undefined || quantity === null)
        return req.error(400, 'Quantity is required');

      if (!Number.isInteger(quantity))
        return req.error(400, 'Quantity must be a whole number');

      if (quantity <= 0)
        return req.error(400, `Quantity must be greater than 0. Provided: ${quantity}`);

      // ── book validations
      if (!book)
        return req.error(400, 'Book ID is required');

      const oBook = await SELECT.one.from(Books).where({ ID: book });

      if (!oBook)
        return req.error(404, `Book with ID ${book} not found`);

      // ── stock check
      if (oBook.stock < quantity)
        return req.error(400, 
          `Not enough stock. Available: ${oBook.stock}, Ordered: ${quantity}`);

      if (oBook.stock === 0)
        return req.error(400, `Book is out of stock`);

      const newStock = oBook.stock - quantity;

      await UPDATE(Books)
        .set({ stock: newStock })
        .where({ ID: book });

      console.log(`Order placed — Book: ${book} | ${oBook.stock} → ${newStock}`);
      return { stock: newStock };
    });

    return super.init();
  }
};