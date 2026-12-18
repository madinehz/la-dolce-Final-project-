// ========== Image sources ==========
// Every image on the site comes from this file.
// Swap these URLs for local files in src/assets/images when the real photos are ready.

const unsplash = (id, width = 1000) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=80`

export const images = {
  /* ---------- Dishes ---------- */
  heroDish: unsplash('photo-1600891964092-4316c288032e', 1400),
  trufflePasta: unsplash('photo-1621996346565-e3dbc646d9a9'),
  grilledSalmon: unsplash('photo-1467003909585-2f8a72700288'),
  beefTenderloin: unsplash('photo-1558030006-450675393462'),
  lavaCake: unsplash('photo-1606313564200-e75d5e30476c'),
  caesarSalad: unsplash('photo-1550304943-4f24f54ddde9'),
  margherita: unsplash('photo-1574071318508-1cdbab80d002'),
  bruschetta: unsplash('photo-1572695157366-5e585ab2b69f'),
  gardenSalad: unsplash('photo-1546069901-ba9599a7e63c'),
  tomatoSoup: unsplash('photo-1547592166-23ac45744acd'),
  risotto: unsplash('photo-1476124369491-e7addf5db371'),
  roastChicken: unsplash('photo-1432139555190-58524dae6a55'),
  seafoodPasta: unsplash('photo-1563379926898-05f4575a45d8'),
  tiramisu: unsplash('photo-1571877227200-a0d98ea607e9'),
  pannaCotta: unsplash('photo-1488477181946-6428a0291777'),
  cheesecake: unsplash('photo-1533134242443-d4fd215305ad'),
  platedDish: unsplash('photo-1504674900247-0877df9cc836'),
  burrataSalad: unsplash('photo-1512621776951-a57141f2eefd'),
  chickenSkewers: unsplash('photo-1555939594-58d7cb561ad1'),
  spaghetti: unsplash('photo-1551183053-bf91a1d81141'),
  pennePasta: unsplash('photo-1473093295043-cdd812d0e601'),
  lasagna: unsplash('photo-1574894709920-11b28e7367e3'),
  mushroomPizza: unsplash('photo-1565299624946-b28f40a0ae38'),
  cheesePizza: unsplash('photo-1513104890138-7c749659a591'),
  lambChops: unsplash('photo-1544025162-d76694265947'),
  seaBass: unsplash('photo-1519708227418-c8fd9a32b7a2'),
  ribeye: unsplash('photo-1600891964092-4316c288032e'),
  gelato: unsplash('photo-1563805042-7684c019e1cb'),
  chocolateTorte: unsplash('photo-1578985545062-69928b1d9587'),

  /* ---------- Coffee & drinks ---------- */
  espresso: unsplash('photo-1510591509098-f4fdc6d0ff04'),
  cappuccino: unsplash('photo-1572442388796-11668a67e53d'),
  latte: unsplash('photo-1541167760496-1628856ab772'),
  pourOver: unsplash('photo-1495474472287-4d71bcdd2085'),
  icedCoffee: unsplash('photo-1461023058943-07fcbe16d735'),
  caffeLatte: unsplash('photo-1534778101976-62847782c213'),
  mocha: unsplash('photo-1509042239860-f550ce710b93'),
  orangeJuice: unsplash('photo-1600271886742-f049cd451bba'),
  berrySmoothie: unsplash('photo-1505252585461-04db1eb84625'),
  icedTea: unsplash('photo-1556679343-c7306c1976bc'),
  lemonade: unsplash('photo-1437418747212-8d9709afab22'),
  mojito: unsplash('photo-1513558161293-cdaf765ed2fd'),
  wine: unsplash('photo-1510812431401-41d2bd2722f3'),
  cocktail: unsplash('photo-1551024709-8f23befc6f87'),

  /* ---------- Restaurant & people ---------- */
  diningRoom: unsplash('photo-1517248135467-4c7edcad34c4', 1400),
  diningRoomWarm: unsplash('photo-1552566626-52f8b828add9', 1400),
  terrace: unsplash('photo-1559339352-11d035aa65de', 1400),
  fineDining: unsplash('photo-1414235077428-338989a2e8c0', 1400),
  tableSetting: unsplash('photo-1424847651672-bf20a4b0982b'),
  bar: unsplash('photo-1514362545857-3bc16c4c7d1b'),
  guestsDining: unsplash('photo-1528605248644-14dd04022da1'),
  chef: unsplash('photo-1577219491135-ce391730fb2c'),
  chefCooking: unsplash('photo-1556910103-1c02745aae4d'),
  kitchen: unsplash('photo-1600565193348-f74bd3c7ccdf'),

  /* ---------- Guest avatars ---------- */
  avatarSarah: unsplash('photo-1438761681033-6461ffad8d80', 200),
  avatarDaniel: unsplash('photo-1507003211169-0a1dd7228f2a', 200),
  avatarElif: unsplash('photo-1494790108377-be9c29b29330', 200),
  avatarJames: unsplash('photo-1500648767791-00dcc994a43e', 200),
  avatarLaura: unsplash('photo-1544005313-94ddf0286df2', 200),
  avatarMarco: unsplash('photo-1472099645785-5658abf4ff4e', 200),
}
