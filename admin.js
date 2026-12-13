const SUPABASE_URL = "https://pchpyzlignaidvlcvvpk.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_41CWzPnVzhmP9_e_1VvAyg_t6cckxoy";
const sbClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const STORAGE_ORDERS_KEY = "amandes_orders_db_v1";
const STORAGE_RAW_KEY = "amandes_raw_materials_db_v2";
const STORAGE_PRODUCTS_KEY = "amandes_products_recipes_db_v3";
const STORAGE_EXPENSES_KEY = "amandes_expenses_db_v1";
const STORAGE_SETTINGS_KEY = "amandes_settings_db_v1";
const LOCAL_CLIENT_INBOX_KEY = "amandes_orders_inbox_local";

let activeUserId = null;
let realtimeChannel = null;

function formatARS(num) {
  return "$" + Math.round(Number(num) || 0).toLocaleString("es-AR");
}

const adminIcons = {
  pedidos: `<svg viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 12H26V30H10Z"/><path d="M13 8H23V12H13Z"/><path d="M14 18H22"/><path d="M14 23H20"/></svg>`,
  materiaprima: `<svg viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="10" width="24" height="18" rx="2"/><path d="M6 16H30"/><path d="M14 10V28"/></svg>`,
  productos: `<svg viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10H29"/><path d="M7 18H29"/><path d="M7 26H21"/></svg>`,
  gastos: `<svg viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 28H30"/><path d="M9 24L15 17L21 21L27 12"/></svg>`
};

const adminSections = [
  { id: "pedidos", title: "Pedidos y Ventas", desc: "Descuenta materia prima al tomar el pedido, conecta con clientes y permite pedidos manuales." },
  { id: "materiaprima", title: "Materia Prima y Stock", desc: "Mantené precio mayorista, cargá cantidad comprada y mirá el stock descontado automáticamente." },
  { id: "productos", title: "Productos y Costos", desc: "Cálculo automático según gramos de materia prima + empaque para saber costo, precio y ganancia." },
  { id: "gastos", title: "Gastos y Reposiciones", desc: "Anotá gastos diarios/mensuales en efectivo o transferencia y controlá el balance neto." }
];

const defaultRawMaterials = [
  { id: "harina_0000", name: "Harina 0000 Pigue", price: 22500, baseQty: 25000, purchasedQty: 25000, unit: "g", stock: 25000 },
  { id: "harina_leud", name: "Harina Leudante Cañuelas", price: 6800, baseQty: 5000, purchasedQty: 5000, unit: "g", stock: 5000 },
  { id: "crema_leche", name: "Crema de Leche Remolac", price: 50000, baseQty: 5000, purchasedQty: 5000, unit: "g", stock: 5000 },
  { id: "crema_vainilla", name: "Crema de Vainilla Rich", price: 50000, baseQty: 5000, purchasedQty: 5000, unit: "g", stock: 5000 },
  { id: "nuez", name: "Nuez Partida", price: 17000, baseQty: 1000, purchasedQty: 1000, unit: "g", stock: 1000 },
  { id: "almendras", name: "Almendras", price: 18000, baseQty: 1000, purchasedQty: 1000, unit: "g", stock: 1000 },
  { id: "ddl", name: "Dulce de Leche Panadero Vacalin", price: 41000, baseQty: 10000, purchasedQty: 10000, unit: "g", stock: 10000 },
  { id: "choco_semi", name: "Chocolate Semiamargo Alpino", price: 64800, baseQty: 6000, purchasedQty: 6000, unit: "g", stock: 6000 },
  { id: "choco_blanco", name: "Chocolate Blanco Alpino", price: 65000, baseQty: 6000, purchasedQty: 6000, unit: "g", stock: 6000 },
  { id: "cacao_alpino", name: "Cacao Alpino", price: 6000, baseQty: 180, purchasedQty: 180, unit: "g", stock: 180 },
  { id: "azucar", name: "Azúcar Común Cañela", price: 12000, baseQty: 10000, purchasedQty: 10000, unit: "g", stock: 10000 },
  { id: "azucar_imp", name: "Azúcar Impalpable", price: 13000, baseQty: 5000, purchasedQty: 5000, unit: "g", stock: 5000 },
  { id: "manteca", name: "Manteca", price: 60000, baseQty: 5000, purchasedQty: 5000, unit: "g", stock: 5000 },
  { id: "huevos", name: "Huevos (Maple 30u)", price: 5000, baseQty: 30, purchasedQty: 30, unit: "u", stock: 30 },
  { id: "vainillin", name: "Vainillín", price: 1500, baseQty: 100, purchasedQty: 100, unit: "g", stock: 100 },
  { id: "pasta_balina", name: "Pasta Balina", price: 4500, baseQty: 500, purchasedQty: 500, unit: "g", stock: 500 },
  { id: "leche", name: "Leche", price: 2000, baseQty: 1000, purchasedQty: 2000, unit: "g", stock: 2000 },
  { id: "oporto", name: "Oporto", price: 8000, baseQty: 1000, purchasedQty: 1000, unit: "g", stock: 1000 },
  { id: "maicena", name: "Maicena", price: 15000, baseQty: 5000, purchasedQty: 5000, unit: "g", stock: 5000 },
  { id: "aceite", name: "Aceite", price: 3000, baseQty: 1000, purchasedQty: 1000, unit: "g", stock: 1000 },
  { id: "limon", name: "Limón", price: 2500, baseQty: 10, purchasedQty: 10, unit: "u", stock: 10 },
  { id: "naranja", name: "Naranja", price: 2500, baseQty: 10, purchasedQty: 10, unit: "u", stock: 10 },
  { id: "manzana", name: "Manzana", price: 3500, baseQty: 10, purchasedQty: 10, unit: "u", stock: 10 },
  { id: "banana", name: "Banana", price: 3000, baseQty: 10, purchasedQty: 10, unit: "u", stock: 10 },
  { id: "coco", name: "Coco Rallado", price: 9000, baseQty: 1000, purchasedQty: 1000, unit: "g", stock: 1000 },
  { id: "oreos", name: "Galletitas Oreo (Paquete)", price: 1800, baseQty: 1, purchasedQty: 10, unit: "u", stock: 10 },
  { id: "lincoln", name: "Galletitas Lincoln (Paquete)", price: 1600, baseQty: 1, purchasedQty: 6, unit: "u", stock: 6 },
  { id: "chocolinas", name: "Galletitas Chocolinas (Paquete)", price: 3000, baseQty: 1, purchasedQty: 6, unit: "u", stock: 6 },
  { id: "queso_crema", name: "Queso Crema", price: 4500, baseQty: 340, purchasedQty: 1020, unit: "g", stock: 1020 },
  { id: "pasta_bonobon", name: "Pasta Bon o Bon (Pote 300g)", price: 7000, baseQty: 300, purchasedQty: 600, unit: "g", stock: 600 },
  { id: "bombon_bonobon", name: "Bombón Bon o Bon (Unidad)", price: 900, baseQty: 1, purchasedQty: 12, unit: "u", stock: 12 },
  { id: "membrillo_batata", name: "Dulce Membrillo / Batata", price: 4500, baseQty: 1000, purchasedQty: 2000, unit: "g", stock: 2000 },
  { id: "salsa_frutos", name: "Salsa de Frutos Rojos", price: 3000, baseQty: 1, purchasedQty: 4, unit: "u", stock: 4 },
  { id: "frutillas", name: "Frutillas Frescas", price: 10000, baseQty: 1000, purchasedQty: 1000, unit: "g", stock: 1000 },
  { id: "durazno_lata", name: "Duraznos en Lata", price: 4000, baseQty: 1, purchasedQty: 4, unit: "u", stock: 4 },
  { id: "franui", name: "Franui (Pote)", price: 7000, baseQty: 1, purchasedQty: 3, unit: "u", stock: 3 },
  { id: "rocklets", name: "Rocklets / Confites", price: 9000, baseQty: 1000, purchasedQty: 1000, unit: "g", stock: 1000 }
];

const MASA_SABLEE_VAINILLA = [
  { rawId: "manteca", qty: 150 },
  { rawId: "azucar_imp", qty: 80 },
  { rawId: "huevos", qty: 2 },
  { rawId: "vainillin", qty: 10 },
  { rawId: "harina_0000", qty: 225 }
];

const MASA_SABLEE_CHOCOLATE = [
  { rawId: "harina_0000", qty: 180 },
  { rawId: "cacao_alpino", qty: 20 },
  { rawId: "manteca", qty: 70 },
  { rawId: "azucar_imp", qty: 70 },
  { rawId: "huevos", qty: 1 }
];

const BASE_BUDIN_COMUN = [
  { rawId: "harina_leud", qty: 200 },
  { rawId: "azucar", qty: 200 },
  { rawId: "huevos", qty: 3 },
  { rawId: "crema_leche", qty: 130 },
  { rawId: "manteca", qty: 130 }
];

const BIZCOCHUELO_VAINILLA_16 = [
  { rawId: "huevos", qty: 4 },
  { rawId: "azucar", qty: 160 },
  { rawId: "leche", qty: 160 },
  { rawId: "aceite", qty: 100 },
  { rawId: "harina_leud", qty: 250 }
];

const defaultProducts = [
  {
    id: "b_limon", name: "Budín de Limón", category: "budines",
    specsLabel: "Terminación", specs: ["Glaseado Limón + Ralladura"],
    packagingCost: 1000, multiplier: 2.5, currentPrice: 24000,
    ingredients: [...BASE_BUDIN_COMUN, { rawId: "limon", qty: 1 }, { rawId: "azucar_imp", qty: 150 }]
  },
  {
    id: "b_naranja", name: "Budín de Naranja", category: "budines",
    specsLabel: "Terminación", specs: ["Glaseado Naranja + Ralladura"],
    packagingCost: 1000, multiplier: 2.5, currentPrice: 24000,
    ingredients: [...BASE_BUDIN_COMUN, { rawId: "naranja", qty: 1 }, { rawId: "azucar_imp", qty: 150 }]
  },
  {
    id: "b_vai_chips", name: "Budín Chips de Chocolate", category: "budines",
    specsLabel: "Topping", specs: ["Chips de chocolate semiamargo"],
    packagingCost: 1000, multiplier: 2.5, currentPrice: 24000,
    ingredients: [...BASE_BUDIN_COMUN, { rawId: "choco_semi", qty: 200 }]
  },
  {
    id: "b_marmola", name: "Budín Marmolado", category: "budines",
    specsLabel: "Terminación", specs: ["Baño de chocolate + Cacao Alpino"],
    packagingCost: 1000, multiplier: 2.5, currentPrice: 24000,
    ingredients: [...BASE_BUDIN_COMUN, { rawId: "choco_semi", qty: 100 }, { rawId: "cacao_alpino", qty: 10 }]
  },
  {
    id: "b_coco", name: "Budín de Coco", category: "budines",
    specsLabel: "Terminación", specs: ["Dulce de leche + Baño chocolate + Coco"],
    packagingCost: 1000, multiplier: 2.5, currentPrice: 24000,
    ingredients: [...BASE_BUDIN_COMUN, { rawId: "ddl", qty: 100 }, { rawId: "choco_semi", qty: 100 }, { rawId: "coco", qty: 100 }]
  },
  {
    id: "b_choco", name: "Budín de Chocolate", category: "budines",
    specsLabel: "Terminación", specs: ["Baño de chocolate + Cacao Alpino"],
    packagingCost: 1000, multiplier: 2.5, currentPrice: 26000,
    ingredients: [...BASE_BUDIN_COMUN, { rawId: "choco_semi", qty: 100 }, { rawId: "cacao_alpino", qty: 20 }]
  },
  {
    id: "b_oreo", name: "Budín Oreo", category: "budines",
    specsLabel: "Terminación", specs: ["Baño de chocolate + Oreo"],
    packagingCost: 1000, multiplier: 2.5, currentPrice: 26000,
    ingredients: [...BASE_BUDIN_COMUN, { rawId: "choco_semi", qty: 100 }, { rawId: "oreos", qty: 1 }]
  },
  {
    id: "b_manzana", name: "Budín de Manzana", category: "budines",
    specsLabel: "Terminación", specs: ["Manzana horneada"],
    packagingCost: 1000, multiplier: 2.5, currentPrice: 24000,
    ingredients: [...BASE_BUDIN_COMUN, { rawId: "manzana", qty: 2 }]
  },
  {
    id: "b_hamburg", name: "Budín Hamburgués (Formato Budín)", category: "budines",
    specsLabel: "Terminación", specs: ["Oporto, nuez y chocolate semiamargo"],
    packagingCost: 1000, multiplier: 2.5, currentPrice: 26000,
    ingredients: [
      { rawId: "manteca", qty: 150 }, { rawId: "azucar", qty: 150 }, { rawId: "vainillin", qty: 10 },
      { rawId: "huevos", qty: 3 }, { rawId: "harina_leud", qty: 225 }, { rawId: "oporto", qty: 100 },
      { rawId: "choco_semi", qty: 150 }, { rawId: "nuez", qty: 150 }
    ]
  },
  {
    id: "torta_vai_16", name: "Torta Bizcochuelo Vainilla N° 16 (14/15 porc.)", category: "tortas",
    specsLabel: "Rellenos", specs: ["2 Rellenos ($63.000)", "3 Rellenos ($70.000)"],
    packagingCost: 3900, multiplier: 2.5, currentPrice: 63000,
    ingredients: [...BIZCOCHUELO_VAINILLA_16, { rawId: "ddl", qty: 300 }, { rawId: "choco_semi", qty: 100 }, { rawId: "manteca", qty: 50 }]
  },
  {
    id: "torta_vai_20", name: "Torta Bizcochuelo Vainilla N° 20 (20/21 porc. · Receta x2)", category: "tortas",
    specsLabel: "Rellenos", specs: ["2 Rellenos ($78.000)", "3 Rellenos ($85.000)"],
    packagingCost: 3900, multiplier: 2.5, currentPrice: 78000,
    ingredients: [
      { rawId: "huevos", qty: 8 }, { rawId: "azucar", qty: 320 }, { rawId: "leche", qty: 320 },
      { rawId: "aceite", qty: 200 }, { rawId: "harina_leud", qty: 500 }, { rawId: "ddl", qty: 500 }, { rawId: "choco_semi", qty: 200 }
    ]
  },
  {
    id: "torta_vai_24", name: "Torta Bizcochuelo Vainilla N° 24 (40/60 porc. · Receta x2)", category: "tortas",
    specsLabel: "Rellenos", specs: ["2 Rellenos - 40/45 porc. ($95.000)", "3 Rellenos - 55/60 porc. ($110.000)"],
    packagingCost: 3900, multiplier: 2.5, currentPrice: 95000,
    ingredients: [
      { rawId: "huevos", qty: 8 }, { rawId: "azucar", qty: 320 }, { rawId: "leche", qty: 320 },
      { rawId: "aceite", qty: 200 }, { rawId: "harina_leud", qty: 500 }, { rawId: "ddl", qty: 600 }, { rawId: "choco_semi", qty: 250 }
    ]
  },
  {
    id: "torta_choco_16", name: "Torta Bizcochuelo Chocolate N° 16 (14/15 porc.)", category: "tortas",
    specsLabel: "Rellenos", specs: ["2 Rellenos ($63.000)", "3 Rellenos ($70.000)"],
    packagingCost: 3900, multiplier: 2.5, currentPrice: 63000,
    ingredients: [...BIZCOCHUELO_VAINILLA_16, { rawId: "cacao_alpino", qty: 100 }, { rawId: "ddl", qty: 300 }, { rawId: "choco_semi", qty: 100 }]
  },
  {
    id: "torta_choco_20", name: "Torta Bizcochuelo Chocolate N° 20 (20/21 porc. · Receta x2)", category: "tortas",
    specsLabel: "Rellenos", specs: ["2 Rellenos ($78.000)", "3 Rellenos ($85.000)"],
    packagingCost: 3900, multiplier: 2.5, currentPrice: 78000,
    ingredients: [
      { rawId: "huevos", qty: 8 }, { rawId: "azucar", qty: 320 }, { rawId: "leche", qty: 320 },
      { rawId: "aceite", qty: 200 }, { rawId: "harina_leud", qty: 500 }, { rawId: "cacao_alpino", qty: 200 },
      { rawId: "ddl", qty: 500 }, { rawId: "choco_semi", qty: 200 }
    ]
  },
  {
    id: "torta_choco_24", name: "Torta Bizcochuelo Chocolate N° 24 (40/60 porc. · Receta x2)", category: "tortas",
    specsLabel: "Rellenos", specs: ["2 Rellenos - 40/45 porc. ($95.000)", "3 Rellenos - 55/60 porc. ($110.000)"],
    packagingCost: 3900, multiplier: 2.5, currentPrice: 95000,
    ingredients: [
      { rawId: "huevos", qty: 8 }, { rawId: "azucar", qty: 320 }, { rawId: "leche", qty: 320 },
      { rawId: "aceite", qty: 200 }, { rawId: "harina_leud", qty: 500 }, { rawId: "cacao_alpino", qty: 200 },
      { rawId: "ddl", qty: 600 }, { rawId: "choco_semi", qty: 250 }
    ]
  },
  {
    id: "torta_hamburg_16", name: "Torta Budín Hamburgués N° 16 (20 porc. · Sin relleno)", category: "tortas",
    specsLabel: "Medida", specs: ["N° 16 - 20 porciones ($68.000)"],
    packagingCost: 3900, multiplier: 2.5, currentPrice: 68000,
    ingredients: [
      { rawId: "manteca", qty: 150 }, { rawId: "azucar", qty: 150 }, { rawId: "vainillin", qty: 10 },
      { rawId: "huevos", qty: 3 }, { rawId: "harina_leud", qty: 225 }, { rawId: "oporto", qty: 100 },
      { rawId: "choco_semi", qty: 150 }, { rawId: "nuez", qty: 150 }
    ]
  },
  {
    id: "torta_hamburg_20", name: "Torta Budín Hamburgués N° 20 (25 porc. · Receta x2)", category: "tortas",
    specsLabel: "Medida", specs: ["N° 20 - 25 porciones ($83.000)"],
    packagingCost: 3900, multiplier: 2.5, currentPrice: 83000,
    ingredients: [
      { rawId: "manteca", qty: 300 }, { rawId: "azucar", qty: 300 }, { rawId: "vainillin", qty: 20 },
      { rawId: "huevos", qty: 6 }, { rawId: "harina_leud", qty: 450 }, { rawId: "oporto", qty: 200 },
      { rawId: "choco_semi", qty: 300 }, { rawId: "nuez", qty: 300 }
    ]
  },
  {
    id: "torta_hamburg_24", name: "Torta Budín Hamburgués N° 24 (60 porc. · Receta x2)", category: "tortas",
    specsLabel: "Medida", specs: ["N° 24 - 60 porciones ($100.000)"],
    packagingCost: 3900, multiplier: 2.5, currentPrice: 100000,
    ingredients: [
      { rawId: "manteca", qty: 300 }, { rawId: "azucar", qty: 300 }, { rawId: "vainillin", qty: 20 },
      { rawId: "huevos", qty: 6 }, { rawId: "harina_leud", qty: 450 }, { rawId: "oporto", qty: 200 },
      { rawId: "choco_semi", qty: 300 }, { rawId: "nuez", qty: 300 }
    ]
  },
  {
    id: "rogel", name: "Torta Rogel", category: "tortas",
    specsLabel: "Terminación", specs: ["Dulce de leche + Merengue italiano"],
    packagingCost: 3900, multiplier: 2.5, currentPrice: 55000,
    ingredients: [
      { rawId: "harina_0000", qty: 500 }, { rawId: "manteca", qty: 100 }, { rawId: "huevos", qty: 5 },
      { rawId: "ddl", qty: 600 }, { rawId: "azucar", qty: 200 }
    ]
  },
  {
    id: "pastaflora", name: "Pastaflora", category: "tartas",
    specsLabel: "Sabor", specs: ["Membrillo (500g)", "Batata (500g)"],
    packagingCost: 1800, multiplier: 2.5, currentPrice: 30000,
    ingredients: [
      { rawId: "manteca", qty: 110 }, { rawId: "azucar", qty: 110 }, { rawId: "vainillin", qty: 10 },
      { rawId: "limon", qty: 1 }, { rawId: "huevos", qty: 1 }, { rawId: "harina_leud", qty: 200 },
      { rawId: "membrillo_batata", qty: 500 }
    ]
  },
  {
    id: "cheesecake", name: "Cheesecake", category: "tartas",
    specsLabel: "Topping", specs: ["Con salsa de frutos rojos"],
    packagingCost: 1800, multiplier: 2.5, currentPrice: 58000,
    ingredients: [
      { rawId: "lincoln", qty: 1 }, { rawId: "manteca", qty: 80 }, { rawId: "queso_crema", qty: 340 },
      { rawId: "azucar", qty: 200 }, { rawId: "huevos", qty: 3 }, { rawId: "crema_leche", qty: 110 },
      { rawId: "salsa_frutos", qty: 1 }
    ]
  },
  {
    id: "brownie", name: "Tarta Brownie", category: "tartas",
    specsLabel: "Agregados", specs: ["Clásico (DDL + Merengue)", "Con Rocklets (100g)", "Con Nueces (100g)", "Con Almendras (100g)"],
    packagingCost: 1800, multiplier: 2.5, currentPrice: 35000,
    ingredients: [
      { rawId: "choco_semi", qty: 150 }, { rawId: "manteca", qty: 110 }, { rawId: "azucar", qty: 400 },
      { rawId: "huevos", qty: 5 }, { rawId: "harina_0000", qty: 200 }, { rawId: "ddl", qty: 200 }
    ]
  },
  {
    id: "tarta_lemon_pie", name: "Tarta Lemon Pie", category: "tartas",
    specsLabel: "Terminación", specs: ["Masa sablee + Relleno Lemon + Merengue"],
    packagingCost: 1800, multiplier: 2.5, currentPrice: 35000,
    ingredients: [...MASA_SABLEE_VAINILLA, { rawId: "limon", qty: 2 }, { rawId: "azucar", qty: 300 }, { rawId: "huevos", qty: 5 }, { rawId: "maicena", qty: 15 }, { rawId: "manteca", qty: 40 }]
  },
  {
    id: "tarta_tofi", name: "Tarta Tofi", category: "tartas",
    specsLabel: "Terminación", specs: ["Masa sablee + DDL + Ganache"],
    packagingCost: 1800, multiplier: 2.5, currentPrice: 29000,
    ingredients: [...MASA_SABLEE_VAINILLA, { rawId: "ddl", qty: 200 }, { rawId: "crema_leche", qty: 50 }, { rawId: "choco_semi", qty: 100 }]
  },
  {
    id: "tarta_frutilla", name: "Tarta de Frutilla", category: "tartas",
    specsLabel: "Terminación", specs: ["Masa sablee + DDL + Crema Rich + Frutillas"],
    packagingCost: 1800, multiplier: 2.5, currentPrice: 29000,
    ingredients: [...MASA_SABLEE_VAINILLA, { rawId: "ddl", qty: 100 }, { rawId: "crema_vainilla", qty: 250 }, { rawId: "frutillas", qty: 250 }]
  },
  {
    id: "tarta_coco", name: "Tarta de Coco", category: "tartas",
    specsLabel: "Terminación", specs: ["DDL + Cubierta de coco"],
    packagingCost: 1800, multiplier: 2.5, currentPrice: 29000,
    ingredients: [
      { rawId: "manteca", qty: 75 }, { rawId: "azucar", qty: 100 }, { rawId: "huevos", qty: 2 },
      { rawId: "limon", qty: 1 }, { rawId: "vainillin", qty: 10 }, { rawId: "harina_leud", qty: 200 },
      { rawId: "leche", qty: 25 }, { rawId: "ddl", qty: 150 }, { rawId: "crema_leche", qty: 50 }, { rawId: "coco", qty: 100 }
    ]
  },
  {
    id: "tarta_durazno", name: "Tarta de Durazno", category: "tartas",
    specsLabel: "Terminación", specs: ["Masa sablee + DDL + Crema Rich + Duraznos"],
    packagingCost: 1800, multiplier: 2.5, currentPrice: 29000,
    ingredients: [...MASA_SABLEE_VAINILLA, { rawId: "ddl", qty: 100 }, { rawId: "crema_vainilla", qty: 250 }, { rawId: "durazno_lata", qty: 1 }]
  },
  {
    id: "tarta_mix_frutal", name: "Tarta Mix Frutal", category: "tartas",
    specsLabel: "Terminación", specs: ["Masa sablee + DDL + Crema Rich + Frutas varias"],
    packagingCost: 1800, multiplier: 2.5, currentPrice: 29000,
    ingredients: [...MASA_SABLEE_VAINILLA, { rawId: "ddl", qty: 100 }, { rawId: "crema_vainilla", qty: 250 }, { rawId: "frutillas", qty: 150 }, { rawId: "banana", qty: 1 }]
  },
  {
    id: "tarta_merengada", name: "Tarta Merengada", category: "tartas",
    specsLabel: "Terminación", specs: ["Masa sablee + DDL + Merengue italiano"],
    packagingCost: 1800, multiplier: 2.5, currentPrice: 29000,
    ingredients: [...MASA_SABLEE_VAINILLA, { rawId: "ddl", qty: 200 }, { rawId: "azucar", qty: 200 }, { rawId: "huevos", qty: 3 }]
  },
  {
    id: "tarta_oreo", name: "Tarta Oreo", category: "tartas",
    specsLabel: "Terminación", specs: ["Masa sablee + DDL + Oreo + Crema Rich"],
    packagingCost: 1800, multiplier: 2.5, currentPrice: 35000,
    ingredients: [...MASA_SABLEE_VAINILLA, { rawId: "ddl", qty: 100 }, { rawId: "oreos", qty: 1 }, { rawId: "crema_vainilla", qty: 150 }]
  },
  {
    id: "tarta_chocotorta", name: "Tarta Chocotorta", category: "tartas",
    specsLabel: "Terminación", specs: ["Masa sablee + Queso crema + DDL + Chocolinas"],
    packagingCost: 1800, multiplier: 2.5, currentPrice: 35000,
    ingredients: [...MASA_SABLEE_VAINILLA, { rawId: "queso_crema", qty: 300 }, { rawId: "ddl", qty: 300 }, { rawId: "chocolinas", qty: 1 }]
  },
  {
    id: "tarta_bonobon", name: "Tarta Bon o Bon", category: "tartas",
    specsLabel: "Terminación", specs: ["Masa sablee + DDL + Pasta Bon o Bon + Ganache + Bombón"],
    packagingCost: 1800, multiplier: 2.5, currentPrice: 35000,
    ingredients: [...MASA_SABLEE_VAINILLA, { rawId: "ddl", qty: 100 }, { rawId: "pasta_bonobon", qty: 150 }, { rawId: "choco_semi", qty: 100 }, { rawId: "bombon_bonobon", qty: 1 }]
  },
  {
    id: "tarta_banofi", name: "Tarta Banofi", category: "tartas",
    specsLabel: "Terminación", specs: ["Masa sablee chocolate + DDL + Banana + Chips + Crema Rich"],
    packagingCost: 1800, multiplier: 2.5, currentPrice: 35000,
    ingredients: [...MASA_SABLEE_CHOCOLATE, { rawId: "ddl", qty: 100 }, { rawId: "banana", qty: 1 }, { rawId: "choco_semi", qty: 50 }, { rawId: "crema_vainilla", qty: 150 }]
  },
  {
    id: "tarta_cata", name: "Tarta Cata", category: "tartas",
    specsLabel: "Terminación", specs: ["Masa sablee chocolate + DDL + Crema Chocotorta + Ganache"],
    packagingCost: 1800, multiplier: 2.5, currentPrice: 35000,
    ingredients: [...MASA_SABLEE_CHOCOLATE, { rawId: "ddl", qty: 225 }, { rawId: "queso_crema", qty: 75 }, { rawId: "choco_semi", qty: 100 }]
  },
  {
    id: "tarta_franui", name: "Tarta Franui", category: "tartas",
    specsLabel: "Terminación", specs: ["Masa sablee vainilla + DDL + Ganache Blanco y Negro + Franui"],
    packagingCost: 1800, multiplier: 2.5, currentPrice: 35000,
    ingredients: [...MASA_SABLEE_VAINILLA, { rawId: "ddl", qty: 100 }, { rawId: "choco_blanco", qty: 150 }, { rawId: "choco_semi", qty: 150 }, { rawId: "franui", qty: 1 }]
  },
  {
    id: "bocaditos_24", name: "Bocaditos x24 unidades", category: "bocaditos",
    specsLabel: "Sabor (hasta 3 gustos)", specs: ["Lemon Pie", "Oreo", "Chocotorta", "Bon o Bon", "Banatofi", "Cata", "Franui", "Coco", "Tofi", "Frutal", "Brownie chocolate", "Lemonie"],
    packagingCost: 900, multiplier: 2.5, currentPrice: 30000,
    ingredients: [...MASA_SABLEE_VAINILLA, { rawId: "ddl", qty: 50 }]
  },
  {
    id: "bocadito_brownie", name: "Bocaditos Brownie (x24)", category: "bocaditos",
    specsLabel: "Terminación", specs: ["Brownie con dulce de leche y merengue"],
    packagingCost: 900, multiplier: 2.5, currentPrice: 30000,
    ingredients: [{ rawId: "choco_semi", qty: 150 }, { rawId: "manteca", qty: 110 }, { rawId: "azucar", qty: 400 }, { rawId: "huevos", qty: 5 }, { rawId: "harina_0000", qty: 200 }, { rawId: "ddl", qty: 200 }]
  },
  {
    id: "bocadito_brownie_limon", name: "Bocaditos Brownie Limón (x24)", category: "bocaditos",
    specsLabel: "Terminación", specs: ["Brownie cítrico de limón"],
    packagingCost: 900, multiplier: 2.5, currentPrice: 30000,
    ingredients: [{ rawId: "azucar", qty: 250 }, { rawId: "huevos", qty: 4 }, { rawId: "manteca", qty: 160 }, { rawId: "limon", qty: 2 }, { rawId: "harina_0000", qty: 150 }]
  },
  {
    id: "alfa_maicena", name: "Alfajores de Maicena (x24 unidades)", category: "bocaditos",
    specsLabel: "Terminación", specs: ["DDL + Coco rallado"],
    packagingCost: 900, multiplier: 2.5, currentPrice: 17000,
    ingredients: [{ rawId: "manteca", qty: 160 }, { rawId: "azucar_imp", qty: 90 }, { rawId: "maicena", qty: 190 }, { rawId: "huevos", qty: 3 }, { rawId: "vainillin", qty: 10 }, { rawId: "limon", qty: 1 }, { rawId: "harina_leud", qty: 125 }, { rawId: "ddl", qty: 20 }, { rawId: "coco", qty: 2 }]
  },
  {
    id: "alfa_chocolate", name: "Alfajores de Chocolate (x12 unidades)", category: "bocaditos",
    specsLabel: "Terminación", specs: ["Rellenos con DDL y bañados en chocolate"],
    packagingCost: 300, multiplier: 2.5, currentPrice: 15000,
    ingredients: [{ rawId: "manteca", qty: 150 }, { rawId: "azucar_imp", qty: 70 }, { rawId: "huevos", qty: 1 }, { rawId: "maicena", qty: 50 }, { rawId: "cacao_alpino", qty: 20 }, { rawId: "harina_leud", qty: 125 }, { rawId: "ddl", qty: 20 }, { rawId: "choco_semi", qty: 40 }]
  },
  {
    id: "galle_deco", name: "Galletitas Decoradas (Por Docena)", category: "bocaditos",
    specsLabel: "Decoración", specs: ["Forradas con Pasta Balina (35g)"],
    packagingCost: 900, multiplier: 2.5, currentPrice: 30000,
    ingredients: [{ rawId: "manteca", qty: 250 }, { rawId: "azucar_imp", qty: 200 }, { rawId: "vainillin", qty: 10 }, { rawId: "huevos", qty: 1 }, { rawId: "harina_0000", qty: 500 }, { rawId: "pasta_balina", qty: 35 }]
  },
  {
    id: "shot_unidad", name: "Shots (Unidad · 100g de relleno)", category: "candybar",
    specsLabel: "Sabor", specs: ["Chocotorta", "Oreo", "Lemon Pie", "Bon o Bon", "Tiramisú / Bariloche", "Frutos Rojos"],
    packagingCost: 300, multiplier: 2.5, currentPrice: 3000,
    ingredients: [{ rawId: "ddl", qty: 50 }, { rawId: "queso_crema", qty: 50 }]
  },
  {
    id: "cupcakes_20", name: "Cupcakes (Receta x20 unidades · $2000 c/u)", category: "candybar",
    specsLabel: "Sabor / Decoración", specs: ["Vainilla / Chocolate con frosting"],
    packagingCost: 900, multiplier: 2.5, currentPrice: 40000,
    ingredients: [{ rawId: "huevos", qty: 4 }, { rawId: "azucar", qty: 225 }, { rawId: "vainillin", qty: 10 }, { rawId: "aceite", qty: 200 }, { rawId: "leche", qty: 100 }, { rawId: "harina_leud", qty: 300 }]
  },
  {
    id: "cajita_trufas_15", name: "Cajita de Trufas x15", category: "candybar",
    specsLabel: "Sabor", specs: ["Bizcochuelo + Dulce de leche"],
    packagingCost: 300, multiplier: 2.5, currentPrice: 9000,
    ingredients: [{ rawId: "harina_leud", qty: 100 }, { rawId: "huevos", qty: 2 }, { rawId: "ddl", qty: 150 }, { rawId: "coco", qty: 30 }]
  },
  {
    id: "paleta_trufa", name: "Paleta Trufa (Unidad)", category: "candybar",
    specsLabel: "Terminación", specs: ["Bizcochuelo y dulce de leche bañada"],
    packagingCost: 150, multiplier: 2.5, currentPrice: 2000,
    ingredients: [{ rawId: "harina_leud", qty: 25 }, { rawId: "ddl", qty: 30 }, { rawId: "choco_semi", qty: 25 }]
  },
  {
    id: "popcake", name: "Popcake (Unidad)", category: "candybar",
    specsLabel: "Terminación", specs: ["Bizcochuelo y dulce de leche"],
    packagingCost: 150, multiplier: 2.5, currentPrice: 1500,
    ingredients: [{ rawId: "harina_leud", qty: 20 }, { rawId: "ddl", qty: 25 }, { rawId: "choco_semi", qty: 20 }]
  },
  {
    id: "oreos_banadas", name: "Oreos Bañadas (Unidad)", category: "candybar",
    specsLabel: "Terminación", specs: ["Oreo bañada en chocolate"],
    packagingCost: 150, multiplier: 2.5, currentPrice: 2000,
    ingredients: [{ rawId: "choco_semi", qty: 25 }]
  }
];

function getRawMaterials() {
  let raw = JSON.parse(localStorage.getItem(STORAGE_RAW_KEY));
  if (!raw) {
    raw = defaultRawMaterials;
    localStorage.setItem(STORAGE_RAW_KEY, JSON.stringify(raw));
  }
  return raw;
}

function saveRawMaterials(raw) {
  localStorage.setItem(STORAGE_RAW_KEY, JSON.stringify(raw));
}

function getProducts() {
  let prods = JSON.parse(localStorage.getItem(STORAGE_PRODUCTS_KEY));
  if (!prods) {
    prods = defaultProducts;
    localStorage.setItem(STORAGE_PRODUCTS_KEY, JSON.stringify(prods));
  }
  return prods;
}

function saveProducts(prods) {
  localStorage.setItem(STORAGE_PRODUCTS_KEY, JSON.stringify(prods));
}

function getOrders() {
  return JSON.parse(localStorage.getItem(STORAGE_ORDERS_KEY) || "[]");
}

function getExpenses() {
  return JSON.parse(localStorage.getItem(STORAGE_EXPENSES_KEY) || "[]");
}

function getUnitCost(rawMaterial) {
  if (!rawMaterial || !rawMaterial.baseQty) return 0;
  return Number(rawMaterial.price || 0) / Number(rawMaterial.baseQty);
}

function isCashMethod(methodStr) {
  return String(methodStr || "").toLowerCase().includes("efectivo");
}

/* ================= SINCRONIZACIÓN NUBE SUPABASE ================= */
function applyPayloadToLocal(p) {
  if (!p || typeof p !== "object") return;
  if (Array.isArray(p.orders)) localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(p.orders));
  if (Array.isArray(p.raw)) localStorage.setItem(STORAGE_RAW_KEY, JSON.stringify(p.raw));
  if (Array.isArray(p.products)) localStorage.setItem(STORAGE_PRODUCTS_KEY, JSON.stringify(p.products));
  if (Array.isArray(p.expenses)) localStorage.setItem(STORAGE_EXPENSES_KEY, JSON.stringify(p.expenses));
  if (p.settings && typeof p.settings === "object") {
    localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(p.settings));
  }
}

async function syncCloudStateToLocal(userId) {
  const { data, error } = await sbClient
    .from("amandes_state")
    .select("payload")
    .eq("id", "amandes_main")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    console.error("Error leyendo estado de Supabase:", error.message);
    return;
  }

  if (data?.payload && Object.keys(data.payload).length > 0) {
    applyPayloadToLocal(data.payload);
  } else {
    getRawMaterials();
    getProducts();
    await pushLocalStateToCloud(userId);
  }
}

async function pushLocalStateToCloud(forcedUserId = null) {
  const userId = forcedUserId || activeUserId;
  if (!userId) return;

  const payload = {
    orders: getOrders(),
    raw: getRawMaterials(),
    products: getProducts(),
    expenses: getExpenses(),
    settings: JSON.parse(localStorage.getItem(STORAGE_SETTINGS_KEY) || "{}")
  };

  const { error } = await sbClient
    .from("amandes_state")
    .upsert({
      id: "amandes_main",
      user_id: userId,
      payload,
      updated_at: new Date().toISOString()
    }, { onConflict: "id" });

  if (error) {
    console.error("Error guardando en Supabase:", error.message);
  }
}

function subscribeRealtimeState(userId) {
  if (realtimeChannel) {
    sbClient.removeChannel(realtimeChannel);
  }
  realtimeChannel = sbClient
    .channel("amandes_state_sync")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "amandes_state", filter: `user_id=eq.${userId}` },
      (change) => {
        if (change.new?.payload) {
          applyPayloadToLocal(change.new.payload);
          loadSettings();
          updateGlobalRevenue();
          if (currentSectionId === "pedidos") renderOrdersList();
          else if (currentSectionId === "materiaprima") renderMateriaPrimaSection();
          else if (currentSectionId === "productos") renderProductosSection();
          else if (currentSectionId === "gastos") renderGastosSection();
        }
      }
    )
    .on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "amandes_orders_inbox" },
      async () => {
        await pullIncomingClientOrders();
      }
    )
    .subscribe();
}

function getLocalClientInboxOrders() {
  try {
    const raw = localStorage.getItem(LOCAL_CLIENT_INBOX_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (_e) {
    return [];
  }
}

function clearImportedLocalInboxOrders(importedIds) {
  try {
    const setIds = new Set(importedIds);
    const remaining = getLocalClientInboxOrders().filter(o => !setIds.has(o.id));
    localStorage.setItem(LOCAL_CLIENT_INBOX_KEY, JSON.stringify(remaining));
  } catch (_e) {}
}

async function pullIncomingClientOrders() {
  const combinedRows = [];
  const supabaseIdsToDelete = [];
  const localIdsToClear = [];

  const { data, error } = await sbClient
    .from("amandes_orders_inbox")
    .select("id, order_data")
    .order("created_at", { ascending: true });

  if (!error && Array.isArray(data)) {
    data.forEach(row => {
      if (row && row.order_data) {
        combinedRows.push({ rowId: row.id, order: row.order_data, fromSupabase: true });
      }
    });
  }

  getLocalClientInboxOrders().forEach(localOrder => {
    if (localOrder && localOrder.id && !combinedRows.some(r => r.order?.id === localOrder.id)) {
      combinedRows.push({ rowId: localOrder.id, order: localOrder, fromSupabase: false });
    }
  });

  if (combinedRows.length === 0) return;

  const currentOrders = getOrders();
  const existingIds = new Set(currentOrders.map(o => o.id));
  let addedCount = 0;

  combinedRows.forEach(entry => {
    const incoming = entry.order;
    if (incoming && incoming.id) {
      if (!existingIds.has(incoming.id)) {
        const processedOrder = deductStockForOrder({
          ...incoming,
          source: incoming.source || "web_clientes",
          status: incoming.status || (incoming.requiresQuote ? "A cotizar" : "Pendiente")
        });
        currentOrders.push(processedOrder);
        existingIds.add(incoming.id);
        addedCount++;
      }
      if (entry.fromSupabase && entry.rowId) {
        supabaseIdsToDelete.push(entry.rowId);
      } else if (entry.order.id) {
        localIdsToClear.push(entry.order.id);
      }
    }
  });

  if (addedCount > 0) {
    localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(currentOrders));
    await pushLocalStateToCloud();
  }

  if (supabaseIdsToDelete.length > 0) {
    await sbClient.from("amandes_orders_inbox").delete().in("id", supabaseIdsToDelete);
  }
  if (localIdsToClear.length > 0) {
    clearImportedLocalInboxOrders(localIdsToClear);
  }

  if (addedCount > 0) {
    updateGlobalRevenue();
    if (currentSectionId === "pedidos") renderOrdersList();
    if (currentSectionId === "materiaprima") renderMateriaPrimaSection();
    if (currentSectionId === "gastos") renderGastosSection();
  }
}

function deductStockForProduct(productId, qty) {
  if (!productId) return false;
  const products = getProducts();
  const matched = products.find(p => p.id === productId);
  if (!matched || !Array.isArray(matched.ingredients)) return false;

  const rawList = getRawMaterials();
  const multiplierQty = Number(qty || 1);

  matched.ingredients.forEach(ing => {
    const raw = rawList.find(r => r.id === ing.rawId);
    if (raw) {
      const used = Number(ing.qty || 0) * multiplierQty;
      raw.stock = Math.max(0, Number(raw.stock || 0) - used);
    }
  });

  saveRawMaterials(rawList);
  return true;
}

function matchStoreItemToProduct(item, products) {
  if (item.productId) {
    return products.find(p => p.id === item.productId) || null;
  }
  const titleLower = String(item.title || "").toLowerCase();
  const detailsLower = String(item.details || "").toLowerCase();
  const combined = `${titleLower} ${detailsLower}`;

  if (combined.includes("bizcochuelo")) {
    const isChoco = combined.includes("chocolate");
    if (combined.includes("24")) return products.find(p => p.id === (isChoco ? "torta_choco_24" : "torta_vai_24"));
    if (combined.includes("20")) return products.find(p => p.id === (isChoco ? "torta_choco_20" : "torta_vai_20"));
    return products.find(p => p.id === (isChoco ? "torta_choco_16" : "torta_vai_16"));
  }
  if (combined.includes("hamburg")) {
    if (combined.includes("24")) return products.find(p => p.id === "torta_hamburg_24");
    if (combined.includes("20")) return products.find(p => p.id === "torta_hamburg_20");
    if (combined.includes("16")) return products.find(p => p.id === "torta_hamburg_16");
    return products.find(p => p.id === "b_hamburg");
  }
  if (combined.includes("bocadito")) {
    if (combined.includes("limón") || combined.includes("limon")) return products.find(p => p.id === "bocadito_brownie_limon");
    if (combined.includes("brownie")) return products.find(p => p.id === "bocadito_brownie");
    return products.find(p => p.id === "bocaditos_24");
  }
  if (combined.includes("shot")) return products.find(p => p.id === "shot_unidad");

  return products.find(p => {
    const n = p.name.toLowerCase();
    return titleLower.includes(n) || detailsLower.includes(n);
  }) || null;
}

function deductStockForOrder(order) {
  if (!order || order.stockDeducted) return order;
  const products = getProducts();

  (order.items || []).forEach(item => {
    const qty = Number(item.qty || 1);
    const matched = matchStoreItemToProduct(item, products);
    if (matched) {
      deductStockForProduct(matched.id, qty);
    }
  });

  return { ...order, stockDeducted: true };
}

function syncNewStoreOrdersStock() {
  const orders = getOrders();
  let changed = false;
  const updated = orders.map(o => {
    if (!o.stockDeducted) {
      changed = true;
      return deductStockForOrder(o);
    }
    return o;
  });
  if (changed) {
    localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(updated));
    pushLocalStateToCloud();
  }
}

function calculateProductCosts(product, rawList) {
  let ingredientsCost = 0;
  (product.ingredients || []).forEach(ing => {
    const raw = rawList.find(r => r.id === ing.rawId);
    if (raw) {
      ingredientsCost += getUnitCost(raw) * Number(ing.qty || 0);
    }
  });
  const packaging = Number(product.packagingCost || 0);
  const totalCost = ingredientsCost + packaging;
  const currentPrice = Number(product.currentPrice || 0);
  const netProfit = currentPrice - totalCost;
  const multiplier = Number(product.multiplier || 2.5);
  const suggestedPrice = totalCost * multiplier;
  const needsIncrease = currentPrice < totalCost;
  return { ingredientsCost, packaging, totalCost, netProfit, suggestedPrice, needsIncrease };
}

function updateGlobalRevenue() {
  const orders = getOrders();
  const total = orders.reduce((acc, o) => acc + Number(o.finalTotal || 0), 0);
  const el = document.getElementById("header-total-rev");
  if (el) el.textContent = formatARS(total);
}

const authGate = document.getElementById("auth-gate");
const adminMainApp = document.getElementById("admin-main-app");
const adminHeaderControls = document.getElementById("admin-header-controls");
const loginForm = document.getElementById("login-form");
const loginError = document.getElementById("login-error");
const loginSubmitBtn = document.getElementById("login-submit-btn");

const homeAdminView = document.getElementById("home-admin-view");
const detailAdminView = document.getElementById("detail-admin-view");
const adminSectionsGrid = document.getElementById("admin-sections-grid");
const adminHomeBtn = document.getElementById("admin-home-btn");
const backToAdminHome = document.getElementById("back-to-admin-home");
const detailAdminIcon = document.getElementById("detail-admin-icon");
const detailAdminTitle = document.getElementById("detail-admin-title");
const detailAdminSubtitle = document.getElementById("detail-admin-subtitle");
const detailAdminContent = document.getElementById("detail-admin-content");

const manualOrderModal = document.getElementById("manual-order-modal");
const manualOrderForm = document.getElementById("manual-order-form");
const manProductSelect = document.getElementById("man-product-select");
const manQtyInput = document.getElementById("man-qty");
const manSpecGroup = document.getElementById("man-spec-group");
const manSpecSelect = document.getElementById("man-spec-select");
const manCustomGroup = document.getElementById("man-custom-group");
const manCustomDetails = document.getElementById("man-custom-details");
const manTotalInput = document.getElementById("man-total");

const rawModal = document.getElementById("raw-modal");
const rawForm = document.getElementById("raw-form");
const restockModal = document.getElementById("restock-modal");
const restockForm = document.getElementById("restock-form");
const manualExpenseModal = document.getElementById("manual-expense-modal");
const manualExpenseForm = document.getElementById("manual-expense-form");
const receiptModal = document.getElementById("receipt-modal");
const receiptModalBody = document.getElementById("receipt-modal-body");
const customizerModal = document.getElementById("customizer-modal");

let currentSectionId = null;

function initAdminApp() {
  loadSettings();
  syncNewStoreOrdersStock();
  renderHomeSections();
  updateGlobalRevenue();
}

function loadSettings() {
  const settings = JSON.parse(localStorage.getItem(STORAGE_SETTINGS_KEY) || "{}");
  if (settings.theme === "dark") {
    document.body.classList.add("dark-mode");
  } else {
    document.body.classList.remove("dark-mode");
  }
  if (settings.primaryColor) {
    document.documentElement.style.setProperty("--military-primary", settings.primaryColor);
    document.documentElement.style.setProperty("--status-card-bg", settings.primaryColor);
    document.documentElement.style.setProperty("--status-card-border", settings.primaryColor);
    const inp = document.getElementById("custom-primary-color");
    if (inp) inp.value = settings.primaryColor;
  }
  if (settings.bgColor) {
    document.documentElement.style.setProperty("--bg-yellow-light", settings.bgColor);
    const inp = document.getElementById("custom-bg-color");
    if (inp) inp.value = settings.bgColor;
  }
}

document.getElementById("toggle-theme-btn")?.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
  const isDark = document.body.classList.contains("dark-mode");
  const settings = JSON.parse(localStorage.getItem(STORAGE_SETTINGS_KEY) || "{}");
  settings.theme = isDark ? "dark" : "light";
  localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
  pushLocalStateToCloud();
});

document.getElementById("open-customizer-btn")?.addEventListener("click", () => customizerModal?.classList.remove("hidden"));

document.getElementById("close-customizer-modal")?.addEventListener("click", () => {
  const primary = document.getElementById("custom-primary-color")?.value || "#3b4d20";
  const bg = document.getElementById("custom-bg-color")?.value || "#fefbe8";
  document.documentElement.style.setProperty("--military-primary", primary);
  document.documentElement.style.setProperty("--status-card-bg", primary);
  document.documentElement.style.setProperty("--status-card-border", primary);
  document.documentElement.style.setProperty("--bg-yellow-light", bg);
  const settings = JSON.parse(localStorage.getItem(STORAGE_SETTINGS_KEY) || "{}");
  settings.primaryColor = primary;
  settings.bgColor = bg;
  localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
  customizerModal?.classList.add("hidden");
  pushLocalStateToCloud();
});

document.getElementById("customizer-backdrop")?.addEventListener("click", () => customizerModal?.classList.add("hidden"));

document.getElementById("reset-colors-btn")?.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_SETTINGS_KEY);
  document.documentElement.style.removeProperty("--military-primary");
  document.documentElement.style.removeProperty("--status-card-bg");
  document.documentElement.style.removeProperty("--status-card-border");
  document.documentElement.style.removeProperty("--bg-yellow-light");
  customizerModal?.classList.add("hidden");
  loadSettings();
  pushLocalStateToCloud();
});

function renderHomeSections() {
  if (!adminSectionsGrid) return;
  adminSectionsGrid.innerHTML = "";
  adminSections.forEach(sec => {
    const card = document.createElement("div");
    card.className = "category-card";
    card.innerHTML = `
      <div class="cat-icon">${adminIcons[sec.id] || ""}</div>
      <h2>${sec.title}</h2>
      <p>${sec.desc}</p>
      <span class="cat-cta">Abrir sección →</span>
    `;
    card.addEventListener("click", () => openSection(sec.id));
    adminSectionsGrid.appendChild(card);
  });
}

function showHomeView() {
  if (!activeUserId) return;
  currentSectionId = null;
  detailAdminView?.classList.add("hidden");
  homeAdminView?.classList.remove("hidden");
}

adminHomeBtn?.addEventListener("click", showHomeView);
backToAdminHome?.addEventListener("click", showHomeView);

function openSection(secId) {
  currentSectionId = secId;
  homeAdminView?.classList.add("hidden");
  detailAdminView?.classList.remove("hidden");
  const sec = adminSections.find(s => s.id === secId);
  if (detailAdminIcon) detailAdminIcon.innerHTML = adminIcons[secId] || "";
  if (detailAdminTitle) detailAdminTitle.textContent = sec?.title || "";
  if (detailAdminSubtitle) detailAdminSubtitle.textContent = sec?.desc || "";
  if (detailAdminContent) detailAdminContent.innerHTML = "";

  if (secId === "pedidos") renderPedidosSection();
  else if (secId === "materiaprima") renderMateriaPrimaSection();
  else if (secId === "productos") renderProductosSection();
  else if (secId === "gastos") renderGastosSection();
}

/* ================= 1. PEDIDOS Y VENTAS ================= */
function populateManualProductSelect(selectedId = "") {
  if (!manProductSelect) return;
  const products = getProducts();
  manProductSelect.innerHTML = "";
  products.forEach(p => {
    const opt = document.createElement("option");
    opt.value = p.id;
    opt.textContent = `${p.name} — ${formatARS(p.currentPrice)}`;
    manProductSelect.appendChild(opt);
  });
  const otherOpt = document.createElement("option");
  otherOpt.value = "OTRO";
  otherOpt.textContent = "OTRO (Anotar a mano)";
  manProductSelect.appendChild(otherOpt);

  if (selectedId) {
    manProductSelect.value = selectedId;
  } else if (products.length > 0) {
    manProductSelect.value = products[0].id;
  }
  handleManualProductChange();
}

function handleManualProductChange() {
  if (!manProductSelect) return;
  const selVal = manProductSelect.value;
  const qty = Math.max(1, Number(manQtyInput?.value || 1));

  if (selVal === "OTRO") {
    manSpecGroup?.classList.add("hidden");
    manCustomGroup?.classList.remove("hidden");
    if (manCustomDetails) manCustomDetails.required = true;
    return;
  }

  manCustomGroup?.classList.add("hidden");
  if (manCustomDetails) manCustomDetails.required = false;

  const products = getProducts();
  const prod = products.find(p => p.id === selVal);
  if (prod) {
    const specs = Array.isArray(prod.specs) && prod.specs.length ? prod.specs : ["Clásico"];
    if (manSpecSelect) manSpecSelect.innerHTML = specs.map(s => `<option value="${s}">${s}</option>`).join("");
    manSpecGroup?.classList.remove("hidden");
    if (manTotalInput) manTotalInput.value = Math.round(Number(prod.currentPrice || 0) * qty);
  }
}

manProductSelect?.addEventListener("change", handleManualProductChange);
manQtyInput?.addEventListener("input", () => {
  if (manProductSelect?.value !== "OTRO") {
    handleManualProductChange();
  }
});

function renderPedidosSection() {
  if (!detailAdminContent) return;
  syncNewStoreOrdersStock();
  detailAdminContent.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
      <h3 style="color:var(--military-primary); font-size:1.25rem;">Pedidos y Ventas</h3>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button type="button" id="refresh-client-orders-btn" class="btn-gray">Actualizar pedidos web</button>
        <button type="button" id="open-manual-order-modal" class="btn-military">+ Tomar Pedido Manual</button>
      </div>
    </div>
    <div id="orders-container" class="cards-stack"></div>
  `;

  document.getElementById("refresh-client-orders-btn")?.addEventListener("click", async () => {
    await pullIncomingClientOrders();
    renderOrdersList();
  });

  document.getElementById("open-manual-order-modal")?.addEventListener("click", () => {
    manualOrderForm?.reset();
    const editEl = document.getElementById("man-edit-id");
    if (editEl) editEl.value = "";
    if (manQtyInput) manQtyInput.value = 1;
    const titleEl = document.getElementById("manual-order-modal-title");
    if (titleEl) titleEl.textContent = "Tomar Pedido Manual";
    const dateEl = document.getElementById("man-date");
    if (dateEl) dateEl.valueAsDate = new Date();
    populateManualProductSelect();
    manualOrderModal?.classList.remove("hidden");
  });

  renderOrdersList();
}

function renderOrdersList() {
  const container = document.getElementById("orders-container");
  if (!container) return;
  const orders = getOrders();
  if (orders.length === 0) {
    container.innerHTML = `<div class="admin-card" style="text-align:center; color:var(--text-muted);">No hay pedidos aún. Al tomar un pedido se descuentan automáticamente los ingredientes de la receta en Materia Prima y se suma a Ventas.</div>`;
    return;
  }

  container.innerHTML = "";
  orders.slice().reverse().forEach(order => {
    const currentStatus = order.status || "Pendiente";
    const isHighlighted = currentStatus !== "Pendiente";
    const isManual = String(order.id).startsWith("MAN-");
    const isWeb = order.source === "web_clientes" || String(order.id).startsWith("WEB-");
    const designItem = (order.items || []).find(i => i.designImage);

    const card = document.createElement("div");
    card.className = `admin-card ${isHighlighted ? "card-highlighted" : ""}`;
    card.innerHTML = `
      <div class="card-header">
        <span class="card-title">${order.id} — ${order.clientName || "Cliente"} (${order.clientPhone || ""}) ${isWeb ? `<span class="stock-ok" style="margin-left:6px;">Web Clientes</span>` : ""}</span>
        <span class="card-subtitle">Entrega: ${order.deliveryDateLabel || order.deliveryDateISO || "A coordinar"} (${order.deliverySlot || ""})</span>
      </div>
      <div class="card-body">
        <p><strong>Pago:</strong> ${order.paymentMethod || "A convenir"} — <strong>Total / Venta: ${order.requiresQuote ? "A cotizar" : formatARS(order.finalTotal)}</strong> ${order.stockDeducted ? "· <small>Stock descontado</small>" : ""}</p>
        ${(order.items || []).map(i => `<div class="product-item-box">• ${i.qty || 1}x ${i.title || "Pedido"}<br>${String(i.details || "").replace(/\n/g, "<br>")}</div>`).join("")}
      </div>
      <div style="display:flex; justify-content:space-between; align-items:center; margin-top:12px; padding-top:10px; border-top:1.5px solid var(--border-card); flex-wrap:wrap; gap:10px;">
        <div class="order-status-buttons-grid">
          ${["Pendiente", "En preparación", "Listo", "Entregado"].map(st =>
            `<button type="button" class="status-pill-btn ${currentStatus === st ? "active" : ""}" data-status="${st}" data-id="${order.id}">${st}</button>`
          ).join("")}
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          ${designItem?.designImage ? `<button type="button" class="btn-gray btn-design-img">Ver Decoración</button>` : ""}
          ${order.receiptData ? `<button type="button" class="btn-military btn-receipt">Ver Comprobante</button>` : ""}
          ${isManual ? `<button type="button" class="btn-military btn-edit-manual" data-id="${order.id}">Editar</button>` : ""}
          <button type="button" class="btn-danger btn-del-order" data-id="${order.id}">Eliminar</button>
        </div>
      </div>
    `;

    card.querySelectorAll(".status-pill-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const updated = getOrders().map(o => o.id === order.id ? { ...o, status: btn.dataset.status } : o);
        localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(updated));
        pushLocalStateToCloud();
        renderOrdersList();
      });
    });

    const dBtn = card.querySelector(".btn-design-img");
    if (dBtn && designItem?.designImage && receiptModal && receiptModalBody) {
      dBtn.addEventListener("click", () => {
        receiptModalBody.innerHTML = `<p><strong>Decoración — Pedido:</strong> ${order.id}</p><img src="${designItem.designImage}" alt="Decoración" />`;
        receiptModal.classList.remove("hidden");
      });
    }

    const rBtn = card.querySelector(".btn-receipt");
    if (rBtn && receiptModal && receiptModalBody) {
      rBtn.addEventListener("click", () => {
        receiptModalBody.innerHTML = `<p><strong>Pedido:</strong> ${order.id}</p><img src="${order.receiptData}" alt="Comprobante" />`;
        receiptModal.classList.remove("hidden");
      });
    }

    const eBtn = card.querySelector(".btn-edit-manual");
    if (eBtn) {
      eBtn.addEventListener("click", () => {
        const firstItem = order.items?.[0] || {};
        const editEl = document.getElementById("man-edit-id");
        if (editEl) editEl.value = order.id;
        const nameEl = document.getElementById("man-name");
        if (nameEl) nameEl.value = order.clientName || "";
        const phoneEl = document.getElementById("man-phone");
        if (phoneEl) phoneEl.value = order.clientPhone || "";
        if (manQtyInput) manQtyInput.value = firstItem.qty || 1;
        populateManualProductSelect(firstItem.productId || "OTRO");
        if (!firstItem.productId && manCustomDetails) {
          manCustomDetails.value = firstItem.details || "";
        }
        const notesEl = document.getElementById("man-notes");
        if (notesEl) notesEl.value = firstItem.notes || "";
        if (manTotalInput) manTotalInput.value = order.finalTotal || 0;
        const dateEl = document.getElementById("man-date");
        if (dateEl) dateEl.value = order.deliveryDateISO || "";
        const slotEl = document.getElementById("man-slot");
        if (slotEl) slotEl.value = order.deliverySlot || "MAÑANA (10 a 13 hs)";
        const payEl = document.getElementById("man-payment");
        if (payEl) payEl.value = isCashMethod(order.paymentMethod) ? "Efectivo" : "Transferencia Bancaria";
        const titleEl = document.getElementById("manual-order-modal-title");
        if (titleEl) titleEl.textContent = "Editar Pedido Manual";
        manualOrderModal?.classList.remove("hidden");
      });
    }

    card.querySelector(".btn-del-order")?.addEventListener("click", () => {
      if (confirm(`¿Eliminar pedido ${order.id}?`)) {
        const updated = getOrders().filter(o => o.id !== order.id);
        localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(updated));
        pushLocalStateToCloud();
        renderOrdersList();
        updateGlobalRevenue();
      }
    });

    container.appendChild(card);
  });
}

document.getElementById("close-manual-modal")?.addEventListener("click", () => manualOrderModal?.classList.add("hidden"));
document.getElementById("manual-backdrop")?.addEventListener("click", () => manualOrderModal?.classList.add("hidden"));

manualOrderForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const editId = document.getElementById("man-edit-id")?.value || "";
  const name = document.getElementById("man-name")?.value.trim() || "";
  const phone = document.getElementById("man-phone")?.value.trim() || "";
  const selVal = manProductSelect?.value || "OTRO";
  const qty = Math.max(1, Number(manQtyInput?.value || 1));
  const notes = document.getElementById("man-notes")?.value.trim() || "";
  const total = Number(manTotalInput?.value || 0);
  const dateVal = document.getElementById("man-date")?.value || "";
  const slotVal = document.getElementById("man-slot")?.value || "MAÑANA (10 a 13 hs)";
  const paymentMethod = document.getElementById("man-payment")?.value || "Efectivo";

  let itemTitle = "Pedido Manual (Otro)";
  let detailsText = manCustomDetails?.value.trim() || "";
  let productId = null;

  if (selVal !== "OTRO") {
    const prod = getProducts().find(p => p.id === selVal);
    if (prod) {
      productId = prod.id;
      itemTitle = prod.name;
      const specText = manSpecSelect?.value || "Clásico";
      detailsText = `${prod.specsLabel || "Detalle"}: ${specText}`;
    }
  }
  if (notes) {
    detailsText = detailsText ? `${detailsText}\nObs: ${notes}` : `Obs: ${notes}`;
  }

  let orders = getOrders();
  if (editId) {
    orders = orders.map(o => o.id === editId ? {
      ...o,
      clientName: name,
      clientPhone: phone,
      deliveryDateISO: dateVal,
      deliveryDateLabel: dateVal,
      deliverySlot: slotVal,
      paymentMethod,
      finalTotal: total,
      items: [{ productId, title: itemTitle, qty, totalPrice: total, details: detailsText, notes }]
    } : o);
  } else {
    const newOrder = deductStockForOrder({
      id: "MAN-" + Date.now().toString().slice(-6),
      source: "manual_admin",
      createdAt: new Date().toISOString(),
      deliveryDateISO: dateVal,
      deliveryDateLabel: dateVal,
      deliverySlot: slotVal,
      clientName: name,
      clientPhone: phone,
      items: [{ productId, title: itemTitle, qty, totalPrice: total, details: detailsText, notes }],
      finalTotal: total,
      paymentMethod,
      status: "Pendiente",
      stockDeducted: false
    });
    orders.push(newOrder);
  }

  localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(orders));
  pushLocalStateToCloud();
  manualOrderModal?.classList.add("hidden");
  renderOrdersList();
  updateGlobalRevenue();
});

document.getElementById("close-receipt-modal")?.addEventListener("click", () => receiptModal?.classList.add("hidden"));
document.getElementById("receipt-backdrop-el")?.addEventListener("click", () => receiptModal?.classList.add("hidden"));

/* ================= 2. MATERIA PRIMA ================= */
function renderStockBadge(item) {
  const stockNum = Number(item.stock || 0);
  const purchasedQty = Number(item.purchasedQty ?? item.baseQty ?? 0);
  const unit = item.unit || "g";
  const halfThreshold = purchasedQty / 2;

  if (purchasedQty > 0 && stockNum < halfThreshold) {
    return `<span class="stock-alert">${stockNum} ${unit}</span>`;
  }
  return `<span class="stock-ok">${stockNum} ${unit}</span>`;
}

function renderMateriaPrimaSection() {
  if (!detailAdminContent) return;
  const rawList = getRawMaterials();

  detailAdminContent.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
      <h3 style="color:var(--military-primary); font-size:1.25rem;">Listado de Materia Prima</h3>
      <button type="button" id="open-add-raw-btn" class="btn-military">+ Nueva Materia Prima</button>
    </div>

    <div style="display:flex; align-items:center; gap:8px; margin-top:12px; margin-bottom:14px;">
      <div style="position:relative; flex:1; min-width:220px;">
        <span style="position:absolute; left:12px; top:50%; transform:translateY(-50%); pointer-events:none; font-size:1rem;">🔍</span>
        <input
          type="search"
          id="raw-search-input"
          placeholder="Buscar insumo o producto en stock..."
          aria-label="Buscar insumo en stock"
          style="width:100%; padding:10px 12px 10px 38px; border-radius:10px; border:1.5px solid var(--border-card); background:var(--bg-card); color:var(--text-main); font-size:0.95rem;"
        />
      </div>
      <button type="button" id="clear-raw-search-btn" class="btn-gray hidden" style="padding:9px 14px; font-size:0.88rem;">Limpiar</button>
    </div>

    <div class="table-responsive">
      <table class="stock-table">
        <thead>
          <tr>
            <th>Insumo</th>
            <th>Precio por Mayor</th>
            <th>Peso / Cant. Base</th>
            <th>Costo por g / u</th>
            <th>Stock Disponible</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody id="raw-table-body"></tbody>
      </table>
    </div>
  `;

  document.getElementById("open-add-raw-btn")?.addEventListener("click", () => {
    rawForm?.reset();
    const editEl = document.getElementById("raw-edit-id");
    if (editEl) editEl.value = "";
    const unitEl = document.getElementById("raw-unit");
    if (unitEl) unitEl.value = "g";
    const titleEl = document.getElementById("raw-modal-title");
    if (titleEl) titleEl.textContent = "Nueva Materia Prima";
    rawModal?.classList.remove("hidden");
  });

  const tbody = document.getElementById("raw-table-body");
  const searchInput = document.getElementById("raw-search-input");
  const clearSearchBtn = document.getElementById("clear-raw-search-btn");

  function drawRawRows(filterText = "") {
    if (!tbody) return;
    const query = String(filterText || "").trim().toLowerCase();
    const filtered = query
      ? rawList.filter(item => String(item.name || "").toLowerCase().includes(query))
      : rawList;

    tbody.innerHTML = "";

    if (filtered.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align:center; padding:18px; color:var(--text-muted);">
            No se encontraron insumos que coincidan con "${filterText}".
          </td>
        </tr>
      `;
      return;
    }

    filtered.forEach(item => {
      const unitCost = getUnitCost(item);
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong>${item.name}</strong></td>
        <td>${formatARS(item.price)}</td>
        <td>${item.baseQty} ${item.unit}</td>
        <td>${formatARS(unitCost)} / ${item.unit}</td>
        <td>${renderStockBadge(item)}</td>
        <td style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn-military edit-raw-btn" data-id="${item.id}" style="padding:7px 12px; font-size:0.85rem;">Editar</button>
          <button type="button" class="btn-gray restock-raw-btn" data-id="${item.id}" style="padding:7px 12px; font-size:0.85rem;">Comprar / Reponer</button>
        </td>
      `;

      tr.querySelector(".edit-raw-btn")?.addEventListener("click", () => {
        const editEl = document.getElementById("raw-edit-id");
        if (editEl) editEl.value = item.id;
        const nameEl = document.getElementById("raw-name");
        if (nameEl) nameEl.value = item.name;
        const priceEl = document.getElementById("raw-price");
        if (priceEl) priceEl.value = item.price;
        const baseEl = document.getElementById("raw-base-qty");
        if (baseEl) baseEl.value = item.baseQty;
        const unitEl = document.getElementById("raw-unit");
        if (unitEl) unitEl.value = item.unit || "g";
        const stockEl = document.getElementById("raw-stock");
        if (stockEl) stockEl.value = item.stock ?? 0;
        const titleEl = document.getElementById("raw-modal-title");
        if (titleEl) titleEl.textContent = "Editar Materia Prima";
        rawModal?.classList.remove("hidden");
      });

      tr.querySelector(".restock-raw-btn")?.addEventListener("click", () => {
        openRestockModal(item);
      });

      tbody.appendChild(tr);
    });
  }

  searchInput?.addEventListener("input", () => {
    const val = searchInput.value;
    if (clearSearchBtn) {
      clearSearchBtn.classList.toggle("hidden", !val.trim());
    }
    drawRawRows(val);
  });

  clearSearchBtn?.addEventListener("click", () => {
    if (searchInput) {
      searchInput.value = "";
      searchInput.focus();
    }
    clearSearchBtn.classList.add("hidden");
    drawRawRows("");
  });

  drawRawRows("");
}

document.getElementById("close-raw-modal")?.addEventListener("click", () => rawModal?.classList.add("hidden"));
document.getElementById("raw-backdrop")?.addEventListener("click", () => rawModal?.classList.add("hidden"));

rawForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const editId = document.getElementById("raw-edit-id")?.value || "";
  const name = document.getElementById("raw-name")?.value.trim() || "";
  const price = Number(document.getElementById("raw-price")?.value || 0);
  const baseQty = Number(document.getElementById("raw-base-qty")?.value || 1);
  const unit = document.getElementById("raw-unit")?.value || "g";
  const stock = Number(document.getElementById("raw-stock")?.value || 0);

  let rawList = getRawMaterials();
  if (editId) {
    rawList = rawList.map(r => r.id === editId ? { ...r, name, price, baseQty, purchasedQty: stock > (r.purchasedQty || 0) ? stock : (r.purchasedQty || baseQty), unit, stock } : r);
  } else {
    rawList.push({ id: "raw_" + Date.now(), name, price, baseQty, purchasedQty: stock || baseQty, unit, stock });
  }
  saveRawMaterials(rawList);
  pushLocalStateToCloud();
  rawModal?.classList.add("hidden");
  renderMateriaPrimaSection();
});

/* ================= 3. PRODUCTOS Y COSTOS ================= */
function renderProductosSection() {
  if (!detailAdminContent) return;
  detailAdminContent.innerHTML = `
    <div class="sub-tabs-row" id="prod-filter-tabs">
      <button type="button" class="sub-tab-btn active" data-cat="all">Todos</button>
      <button type="button" class="sub-tab-btn" data-cat="budines">Budines</button>
      <button type="button" class="sub-tab-btn" data-cat="tortas">Tortas</button>
      <button type="button" class="sub-tab-btn" data-cat="tartas">Tartas</button>
      <button type="button" class="sub-tab-btn" data-cat="bocaditos">Bocaditos y Alfajores</button>
      <button type="button" class="sub-tab-btn" data-cat="candybar">Shots y Candy Bar</button>
    </div>
    <div id="products-cost-stack" class="cards-stack"></div>
  `;

  document.querySelectorAll("#prod-filter-tabs .sub-tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#prod-filter-tabs .sub-tab-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderProductsCostList(btn.dataset.cat);
    });
  });

  renderProductsCostList("all");
}

function renderProductsCostList(catFilter) {
  const container = document.getElementById("products-cost-stack");
  if (!container) return;
  const rawList = getRawMaterials();
  const products = getProducts().filter(p => catFilter === "all" || p.category === catFilter);

  container.innerHTML = "";
  products.forEach(prod => {
    const calc = calculateProductCosts(prod, rawList);
    const ingLines = (prod.ingredients || []).map(ing => {
      const raw = rawList.find(r => r.id === ing.rawId);
      const ingCost = raw ? getUnitCost(raw) * Number(ing.qty || 0) : 0;
      return `• ${raw ? raw.name : ing.rawId}: <strong>${ing.qty}${raw?.unit || "g"}</strong> (${formatARS(ingCost)})`;
    }).join("<br>");

    const card = document.createElement("div");
    card.className = "admin-card";
    card.innerHTML = `
      <div class="card-header">
        <span class="card-title">${prod.name}</span>
        <span>${calc.needsIncrease
          ? `<span class="stock-alert">Costo supera el precio de venta</span>`
          : `<span class="stock-ok">Ganancia neta: ${formatARS(calc.netProfit)}</span>`}</span>
      </div>
      <div class="card-body">
        <div class="product-item-box">${ingLines || "Sin ingredientes cargados"}</div>
        <div class="cost-badge-row">
          <div class="cost-pill">Materia prima: <strong>${formatARS(calc.ingredientsCost)}</strong></div>
          <div class="cost-pill">Empaque: <strong>${formatARS(calc.packaging)}</strong></div>
          <div class="cost-pill">Costo total: <strong>${formatARS(calc.totalCost)}</strong></div>
          <div class="cost-pill">Precio venta: <strong>${formatARS(prod.currentPrice)}</strong></div>
          <div class="cost-pill">Ganancia: <strong style="color:var(--success-green);">${formatARS(calc.netProfit)}</strong></div>
        </div>
        <div style="display:flex; gap:10px; margin-top:14px; flex-wrap:wrap; align-items:center;">
          <label style="font-size:0.9rem;">Empaque ($):
            <input type="number" class="inp-pack" value="${prod.packagingCost}" min="0" step="any" style="width:100px; padding:6px; border-radius:8px; border:1.5px solid var(--border-card);" />
          </label>
          <label style="font-size:0.9rem;">Precio venta ($):
            <input type="number" class="inp-price" value="${prod.currentPrice}" min="0" step="any" style="width:120px; padding:6px; border-radius:8px; border:1.5px solid var(--border-card);" />
          </label>
          <button type="button" class="btn-military btn-save-prod" style="padding:7px 14px; font-size:0.88rem;">Guardar</button>
          <button type="button" class="btn-gray btn-apply-sug" style="padding:7px 14px; font-size:0.88rem;">Sugerido (×${prod.multiplier}: ${formatARS(calc.suggestedPrice)})</button>
        </div>
      </div>
    `;

    card.querySelector(".btn-save-prod")?.addEventListener("click", () => {
      const newPack = Number(card.querySelector(".inp-pack")?.value || 0);
      const newPrice = Number(card.querySelector(".inp-price")?.value || 0);
      const updated = getProducts().map(p => p.id === prod.id ? { ...p, packagingCost: newPack, currentPrice: newPrice } : p);
      saveProducts(updated);
      pushLocalStateToCloud();
      renderProductsCostList(catFilter);
    });

    card.querySelector(".btn-apply-sug")?.addEventListener("click", () => {
      const updated = getProducts().map(p => p.id === prod.id ? { ...p, currentPrice: Math.round(calc.suggestedPrice) } : p);
      saveProducts(updated);
      pushLocalStateToCloud();
      renderProductsCostList(catFilter);
    });

    container.appendChild(card);
  });
}

/* ================= 4. GASTOS Y REPOSICIONES ================= */
function openRestockModal(rawItem) {
  restockForm?.reset();
  const idEl = document.getElementById("restock-raw-id");
  if (idEl) idEl.value = rawItem.id;
  const labelEl = document.getElementById("restock-raw-label");
  if (labelEl) labelEl.textContent = `Comprar / Reponer: ${rawItem.name} (Stock actual: ${rawItem.stock} ${rawItem.unit})`;
  const dateEl = document.getElementById("restock-date");
  if (dateEl) dateEl.valueAsDate = new Date();
  restockModal?.classList.remove("hidden");
}

document.getElementById("close-restock-modal")?.addEventListener("click", () => restockModal?.classList.add("hidden"));
document.getElementById("restock-backdrop")?.addEventListener("click", () => restockModal?.classList.add("hidden"));

restockForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const rawId = document.getElementById("restock-raw-id")?.value || "";
  const addQty = Number(document.getElementById("restock-qty")?.value || 0);
  const cost = Number(document.getElementById("restock-cost")?.value || 0);
  const paymentMethod = document.getElementById("restock-payment")?.value || "Efectivo";
  const newUnitPriceRaw = document.getElementById("restock-new-unit-price")?.value ?? "";
  const date = document.getElementById("restock-date")?.value || "";

  let rawList = getRawMaterials();
  const target = rawList.find(r => r.id === rawId);
  if (target) {
    const updatedStock = Number(target.stock || 0) + addQty;
    target.stock = updatedStock;
    target.purchasedQty = Math.max(Number(target.purchasedQty ?? target.baseQty ?? 0), addQty, updatedStock);
    if (newUnitPriceRaw !== "") {
      target.price = Number(newUnitPriceRaw);
    }
    saveRawMaterials(rawList);
  }

  const expenses = getExpenses();
  expenses.push({
    id: "EXP-" + Date.now().toString().slice(-6),
    concept: `Compra / Reposición: ${target ? target.name : "Insumo"} (+${addQty}${target?.unit || ""})`,
    amount: cost,
    paymentMethod,
    date
  });
  localStorage.setItem(STORAGE_EXPENSES_KEY, JSON.stringify(expenses));
  pushLocalStateToCloud();

  restockModal?.classList.add("hidden");
  if (currentSectionId === "materiaprima") renderMateriaPrimaSection();
  if (currentSectionId === "gastos") renderGastosSection();
});

function renderGastosSection() {
  if (!detailAdminContent) return;
  const expenses = getExpenses();
  const orders = getOrders();

  const revCash = orders.reduce((acc, o) => isCashMethod(o.paymentMethod) ? acc + Number(o.finalTotal || 0) : acc, 0);
  const revTransfer = orders.reduce((acc, o) => !isCashMethod(o.paymentMethod) ? acc + Number(o.finalTotal || 0) : acc, 0);
  const totalRevenue = revCash + revTransfer;

  const expCash = expenses.reduce((acc, e) => isCashMethod(e.paymentMethod) ? acc + Number(e.amount || 0) : acc, 0);
  const expTransfer = expenses.reduce((acc, e) => !isCashMethod(e.paymentMethod) ? acc + Number(e.amount || 0) : acc, 0);
  const totalExpenses = expCash + expTransfer;

  const netCash = revCash - expCash;
  const netTransfer = revTransfer - expTransfer;
  const balance = totalRevenue - totalExpenses;

  detailAdminContent.innerHTML = `
    <div class="costs-summary-grid">
      <div class="cost-stat-card">
        <span>Ingresos / Ganancias Brutas</span>
        <strong style="color:var(--success-green);">${formatARS(totalRevenue)}</strong>
        <div style="margin-top:8px; font-size:0.88rem; color:var(--text-main); line-height:1.45;">
          <div>Efectivo: <strong>${formatARS(revCash)}</strong></div>
          <div>Transferencia: <strong>${formatARS(revTransfer)}</strong></div>
        </div>
      </div>
      <div class="cost-stat-card">
        <span>Gastos Totales (Contador)</span>
        <strong style="color:var(--danger-red);">${formatARS(totalExpenses)}</strong>
        <div style="margin-top:8px; font-size:0.88rem; color:var(--text-main); line-height:1.45;">
          <div>Efectivo: <strong>${formatARS(expCash)}</strong></div>
          <div>Transferencia: <strong>${formatARS(expTransfer)}</strong></div>
        </div>
      </div>
      <div class="cost-stat-card">
        <span>Ganancia / Balance Neto</span>
        <strong style="color:var(--military-primary);">${formatARS(balance)}</strong>
        <div style="margin-top:8px; font-size:0.88rem; color:var(--text-main); line-height:1.45;">
          <div>Neto Efectivo: <strong>${formatARS(netCash)}</strong></div>
          <div>Neto Transferencia: <strong>${formatARS(netTransfer)}</strong></div>
        </div>
      </div>
    </div>
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
      <h3 style="color:var(--military-primary); font-size:1.25rem;">Registro de Gastos</h3>
      <button type="button" id="open-expense-btn" class="btn-military">+ Anotar Gasto</button>
    </div>
    <div id="expenses-stack" class="cards-stack"></div>
  `;

  document.getElementById("open-expense-btn")?.addEventListener("click", () => {
    manualExpenseForm?.reset();
    const dateEl = document.getElementById("exp-date");
    if (dateEl) dateEl.valueAsDate = new Date();
    manualExpenseModal?.classList.remove("hidden");
  });

  const stack = document.getElementById("expenses-stack");
  if (!stack) return;
  if (expenses.length === 0) {
    stack.innerHTML = `<div class="admin-card" style="text-align:center; color:var(--text-muted);">No hay gastos anotados todavía.</div>`;
    return;
  }

  expenses.slice().reverse().forEach(exp => {
    const payLabel = isCashMethod(exp.paymentMethod) ? "Efectivo" : "Transferencia Bancaria";
    const card = document.createElement("div");
    card.className = "admin-card";
    card.innerHTML = `
      <div class="card-header">
        <span class="card-title">${exp.concept}</span>
        <strong style="color:var(--danger-red);">-${formatARS(exp.amount)}</strong>
      </div>
      <div class="card-body" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <span style="color:var(--text-muted); font-size:0.92rem;">Fecha: ${exp.date} · <strong>${payLabel}</strong></span>
        <button type="button" class="btn-danger del-exp-btn" data-id="${exp.id}">Borrar</button>
      </div>
    `;
    card.querySelector(".del-exp-btn")?.addEventListener("click", () => {
      const updated = getExpenses().filter(x => x.id !== exp.id);
      localStorage.setItem(STORAGE_EXPENSES_KEY, JSON.stringify(updated));
      pushLocalStateToCloud();
      renderGastosSection();
    });
    stack.appendChild(card);
  });
}

document.getElementById("close-expense-modal")?.addEventListener("click", () => manualExpenseModal?.classList.add("hidden"));
document.getElementById("expense-backdrop")?.addEventListener("click", () => manualExpenseModal?.classList.add("hidden"));

manualExpenseForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const concept = document.getElementById("exp-concept")?.value.trim() || "";
  const amount = Number(document.getElementById("exp-amount")?.value || 0);
  const paymentMethod = document.getElementById("exp-payment")?.value || "Efectivo";
  const date = document.getElementById("exp-date")?.value || "";

  const expenses = getExpenses();
  expenses.push({
    id: "EXP-" + Date.now().toString().slice(-6),
    concept,
    amount,
    paymentMethod,
    date
  });
  localStorage.setItem(STORAGE_EXPENSES_KEY, JSON.stringify(expenses));
  pushLocalStateToCloud();
  manualExpenseModal?.classList.add("hidden");
  renderGastosSection();
});

/* ================= AUTENTICACIÓN SUPABASE ================= */
loginForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (loginError) loginError.textContent = "";
  const email = document.getElementById("login-email")?.value.trim() || "";
  const password = document.getElementById("login-password")?.value || "";

  if (loginSubmitBtn) {
    loginSubmitBtn.disabled = true;
    loginSubmitBtn.textContent = "Ingresando...";
  }

  const { error } = await sbClient.auth.signInWithPassword({ email, password });

  if (loginSubmitBtn) {
    loginSubmitBtn.disabled = false;
    loginSubmitBtn.textContent = "Ingresar";
  }

  if (error) {
    if (loginError) loginError.textContent = "Correo o contraseña incorrectos.";
  }
});

document.getElementById("logout-btn")?.addEventListener("click", async () => {
  await sbClient.auth.signOut();
});

sbClient.auth.onAuthStateChange(async (_event, session) => {
  if (session?.user) {
    activeUserId = session.user.id;
    authGate?.classList.add("hidden");
    adminMainApp?.classList.remove("hidden");
    adminHeaderControls?.classList.remove("hidden");
    await syncCloudStateToLocal(activeUserId);
    initAdminApp();
    await pullIncomingClientOrders();
    subscribeRealtimeState(activeUserId);
  } else {
    activeUserId = null;
    if (realtimeChannel) {
      sbClient.removeChannel(realtimeChannel);
      realtimeChannel = null;
    }
    adminMainApp?.classList.add("hidden");
    adminHeaderControls?.classList.add("hidden");
    authGate?.classList.remove("hidden");
  }
});