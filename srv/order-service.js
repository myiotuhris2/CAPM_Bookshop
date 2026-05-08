const cds = require('@sap/cds');

module.exports = cds.service.impl(async function () {

  const messaging = await cds.connect.to('messaging');

  // Publisher
  this.after('CREATE', 'Orders', async (data) => {
    const payload = {
      ID: data.ID,
      product: data.product,
      amount: data.amount
    };

    console.log(' Emitting OrderCreated event:', payload);

    try {
      await messaging.emit('OrderCreated', payload);
    } catch (err) {
      console.error(' Failed to emit event:', err);
    }
  });

  // Subscriber
  messaging.on('OrderCreated', (event) => {
    console.log(' Event received:', event.data);
    console.log(' EVENT RECEIVED (formatted):', JSON.stringify(event.data, null, 2));
  });

});