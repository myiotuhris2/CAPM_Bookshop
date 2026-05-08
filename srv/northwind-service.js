module.exports = cds.service.impl(async function(){
    const external = await cds.connect.to('NorthWind')
    
    this.on('READ', 'Products', req => {
        console.log("forwarding query", req.query)
        return external.run(req.query)
    });

});