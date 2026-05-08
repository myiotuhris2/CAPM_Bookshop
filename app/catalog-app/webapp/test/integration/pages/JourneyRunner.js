sap.ui.define([
    "sap/fe/test/JourneyRunner",
	"catalogapp/test/integration/pages/ListOfBooksList",
	"catalogapp/test/integration/pages/ListOfBooksObjectPage",
	"catalogapp/test/integration/pages/Books_textsObjectPage"
], function (JourneyRunner, ListOfBooksList, ListOfBooksObjectPage, Books_textsObjectPage) {
    'use strict';

    var runner = new JourneyRunner({
        launchUrl: sap.ui.require.toUrl('catalogapp') + '/test/flp.html#app-preview',
        pages: {
			onTheListOfBooksList: ListOfBooksList,
			onTheListOfBooksObjectPage: ListOfBooksObjectPage,
			onTheBooks_textsObjectPage: Books_textsObjectPage
        },
        async: true
    });

    return runner;
});

