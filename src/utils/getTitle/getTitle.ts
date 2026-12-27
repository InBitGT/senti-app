import { getFocusedRouteNameFromRoute } from "expo-router/react-navigation";

const routeTitles: Record<string, Record<string, string>> = {
  "(inventory)": {
    warehouse: "Almacén",
    supplier: "Proveedores",
    categorie: "Categorias",
    entry_stock: "Ingreso de inventario",
    inventory_adjustment: "Ajuste de inventario",
    inventory_movement: "Movimientos de inventario",
    product: "Productos",
    inventory_stock: "Stock de inventario",
    scrap: "Mermas/Desperdicios",
    stock_adjustment: "Ajustes de Stock por conteo",
    stock_count: "Conteo de artículos en almacén",
    unit_measure: "Unidades de medida",
    merchandise: "Mercadería",
    warehouse_zone: "Zonas de almacenes",
    wholesale: "Mayoreo",
    inventory: "Inventario",
    cashier: "Cajero",
    packaging: "Material de empaque",
    service: "Servicios",
    stock_transfer: "Traslados entre bodegas",
    new_stock_transfer: "Nuevo traslado",
  },
  "(kitchen)": {
    ingredient: "Ingredientes",
    recipes: "Recetas",
  },
  "(portfolio)": {
    client: "Clientes",
    client_type: "Tipos de Clientes",
    credit: "Créditos",
    loan_payments: "Pagos de créditos",
    loan_transactions: "Transacciones de créditos",
  },
  "(pos)": {
    invoices: "Facturas",
    payment_methods: "Métodos de pago",
    point_of_sales: "Puntos de venta",
    cachier: "Cajero",
    recipe_pos: "POS de recetas",
  },
  "(config)": {
    tenant: "Empresa",
    users: "Usuarios",
    prep_station: "Estaciones de preparación",
    subscription: "Suscripción",
    plans: "Planes",
    addons: "Add-ons",
    workspaces: "Mis empresas",
    members: "Miembros",
    modules: "Menú de módulos",
  },
  "(menu)": {
    recipe: "Productos del Menú",
  },
};

export const getGroupTitle = (
  groupName: string,
  route: any,
  fallback = "Inicio",
) => {
  const routeName = getFocusedRouteNameFromRoute(route);
  return routeTitles[groupName]?.[routeName ?? ""] ?? fallback;
};
