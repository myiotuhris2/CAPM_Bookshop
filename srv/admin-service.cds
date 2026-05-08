using { my.bookshop as my } from '../db/schema';
service AdminService {
  entity Authors as projection on my.Authors;
  entity Books as projection on my.Books;
  entity Genres as projection on my.Genres;
  entity StockMovements as projection on my.StockMovements;
  action addStock    ( book: my.Books:ID, quantity: Integer, reason: String ) returns { stock: Integer };
  
  // ← NEW
  action removeStock ( book: my.Books:ID, quantity: Integer, reason: String ) returns { stock: Integer };
}