namespace my.training;

entity Orders {
  key ID  : UUID;
  product : String;
  amount  : Integer;
}

event OrderCreated { ID : UUID; product : String; amount : Integer; }