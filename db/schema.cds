using { Currency, cuid, managed, sap } from '@sap/cds/common';
namespace my.bookshop;

entity Books : managed {
  key ID   : Integer;
  title    : localized String(111)  @mandatory;
  descr    : localized String(1111);
  author   : Association to Authors @mandatory;
  genre    : Association to Genres;
  stock    : Integer;
  price    : Price;
  currency : Currency;
}

entity Authors : managed {
  key ID       : Integer;
  name         : String(111) @mandatory;
  dateOfBirth  : Date;
  dateOfDeath  : Date;
  placeOfBirth : String;
  placeOfDeath : String;
  books        : Association to many Books on books.author = $self;
}

/** Hierarchically organized Code List for Genres */
entity Genres : cuid, sap.common.CodeList {
  parent   : Association to Genres;
  children : Composition of many Genres on children.parent = $self;
}

entity StockMovements : managed {
  key ID        : UUID;
  book          : Association to Books;
  movementType  : String(10) enum { ADD; REMOVE; };
  quantity      : Integer;
  reason        : String(255);
  previousStock : Integer;
  newStock      : Integer;
}

type Price : Decimal(9,2);

annotate Books with @fiori.draft.enabled;