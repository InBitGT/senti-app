import {
  StatusAdjustmentStock,
  StatusAdjustmentStockSelect,
} from "@/src/types/stock_adjustment/stock_adjustment.types";

export const ENDPOINT = {
  auth: {
    login: "auth-service/api/auth/login",
    refreshToken: "auth-service/api/auth/refresh",
    switchTenant: "auth-service/api/auth/switch-tenant",
    logout: "auth-service/api/auth/logout",
  },
  drawer: {
    detail: (idRol: string | number) =>
      `module-service/api/role-permission-module/menu/${idRol}`,
  },
  profile: {
    infoUser: (idUser: string | number) => `user-service/api/user/${idUser}`,
    completeProfile: "user-service/api/user/me/complete-profile",
    Address: (idAddress: string | number) =>
      `user-service/api/address/${idAddress}`,
  },
  categorie: {
    info: "inventory-service/api/category",
    detail: (idTenant: string | number) =>
      `inventory-service/api/category?tenant_id=${idTenant}`,
  },
  supplier: {
    info: "inventory-service/api/supplier",
    detail: (idTenant: string | number) =>
      `inventory-service/api/supplier?tenant_id=${idTenant}`,
  },
  stock: {
    detail: (idTenant: string | number) =>
      `inventory-service/api/inventory-stock/summary?tenant_id=${idTenant}`,
  },
  movement: {
    detail: (idTenant: string | number) =>
      `inventory-service/api/inventory-movement?tenant_id=${idTenant}`,
  },
  product: {
    info: "inventory-service/api/product",
    detail: (idTenant: string | number, type: string) =>
      `inventory-service/api/product?tenant_id=${idTenant}&type=${type}`,
    byType: (idTenant: string | number, type: string) =>
      `inventory-service/api/product?tenant_id=${idTenant}&type=${type}`,
  },
  user: {
    info: "user-service/api/user",
    detail: (idTenant: string | number) =>
      `user-service/api/user/tenant/${idTenant}`,
  },
  userBranch: {
    info: "user-service/api/user-branch",
  },
  address: {
    info: "user-service/api/address",
  },
  role: {
    info: "user-service/api/roles",
  },
  stockEntry: {
    info: "inventory-service/api/stock-entry",
    byID: (ID: number | string) => `inventory-service/api/stock-entry/${ID}`,
    adjustment: "inventory-service/api/inventory-adjustment",
    detail: (idTenant: string | number) =>
      `inventory-service/api/stock-entry?tenant_id=${idTenant}`,
  },
  stockTransfer: {
    info: "inventory-service/api/stock-transfer",
    list: (query: string) => `inventory-service/api/stock-transfer?${query}`,
    incoming: (idTenant: string | number, idBranch: string | number) =>
      `inventory-service/api/stock-transfer/incoming?tenant_id=${idTenant}&branch_id=${idBranch}`,
    byID: (ID: number | string) => `inventory-service/api/stock-transfer/${ID}`,
    reception: (ID: number | string) =>
      `inventory-service/api/stock-transfer/${ID}/reception`,
    dispatch: (ID: number | string) =>
      `inventory-service/api/stock-transfer/${ID}/dispatch`,
    receive: (ID: number | string) =>
      `inventory-service/api/stock-transfer/${ID}/receive`,
    cancel: (ID: number | string) =>
      `inventory-service/api/stock-transfer/${ID}/cancel`,
  },
  menuItem: {
    info: "menu-service/api/menu-item/full",
    detail: (idTenant: string | number) =>
      `menu-service/api/menu-item/full?tenant_id=${idTenant}`,
  },
  unitMeasure: {
    info: "inventory-service/api/unit-of-measure",
    detail: (idTenant: string | number) =>
      `inventory-service/api/unit-of-measure?tenant_id=${idTenant}`,
  },
  unitConversion: {
    info: "inventory-service/api/unit-of-measure",
  },
  merchandise: {
    info: "inventory-service/api/product/full",
    detail: (idTenant: string | number) =>
      `inventory-service/api/product/full?tenant_id=${idTenant}&type=finished_product`,
  },
  warehouse: {
    info: "inventory-service/api/warehouse",
    detail: (idTenant: string | number) =>
      `inventory-service/api/warehouse?tenant_id=${idTenant}`,
  },
  stock_count: {
    info: "inventory-service/api/stock-count",
    detailInfo: (idTenant: string | number, idWarehouse: string | number) =>
      `inventory-service/api/stock-count?tenant_id=${idTenant}&warehouse_id=${idWarehouse}`,
    detailInfoProduct: (
      idTenant: string | number,
      idWarehouse: string | number,
    ) =>
      `inventory-service/api/stock-count/stock?warehouse_id=${idWarehouse}&tenant_id=${idTenant}`,
  },
  stock_count_adjustment: {
    info: "inventory-service/api/stock-adjustment",
    changesStatus: (
      adjustment_id: string | number,
      status: StatusAdjustmentStock,
    ) => `inventory-service/api/stock-adjustment/${adjustment_id}/${status}`,
    detailInfo: (
      idTenant: string | number,
      idWarehouse: string | number,
      status: StatusAdjustmentStockSelect,
    ) =>
      `inventory-service/api/stock-adjustment?tenant_id=${idTenant}&warehouse_id=${idWarehouse}&adjustment_status=${status}`,
  },
  customerType: {
    info: `customer-service/api/type`,
    detail: (idTenant: string | number) =>
      `customer-service/api/type/tenant/${idTenant}`,
  },
  customer: {
    info: `customer-service/api/customer`,
    detail: (idTenant: string | number) =>
      `customer-service/api/customer/tenant/${idTenant}`,
  },
  loanPayments: {
    loan: (idCustomer: string | number) =>
      `customer-service/api/customer-credit/customer/${idCustomer}/payment`,
  },
  credit: {
    info: `customer-service/api/customer-credit`,
    detail: (idTenant: string | number) =>
      `customer-service/api/customer-credit?tenant_id=${idTenant}`,
    noCredit: (idTenant: string | number) =>
      `customer-service/api/customer/tenant/${idTenant}/without-credit`,
    previousCredit: (idCustomer: string | number) =>
      `customer-service/api/customer-credit/customer/${idCustomer}/reverse-payment`,
  },
  warehouse_zone: {
    info: `inventory-service/api/warehouse-zone`,
    detail: (idWarehouse: string | number) =>
      `inventory-service/api/warehouse-zone?warehouse_id=${idWarehouse}`,
  },
  movement_credit: {
    detail: (idTenant: string | number) =>
      `customer-service/api/customer-credit/movements?tenant_id=${idTenant}`,
  },
  fiscalDocument: {
    detail: (idBranch: string | number) =>
      `payment-client-service/api/fiscal-document?branch_id=${idBranch}`,
    byID: (idBranch: string | number) =>
      `payment-client-service/api/fiscal-document/${idBranch}`,
  },
  wholesale: {
    info: `inventory-service/api/wholesale-rule`,
    detail: (idTenant: number | string) =>
      `inventory-service/api/wholesale-rule?tenant_id=${idTenant}`,
  },
  pos: {
    detail: (
      idWarehouse: string | number,
      idtenant: string | number,
      type: string,
    ) =>
      `inventory-service/api/pos/products?warehouse_id=${idWarehouse}&tenant_id=${idtenant}&type=${type}`,
    checkout: `payment-client-service/api/order/pos`,
  },
  payments_methods: {
    info: `payment-client-service/api/payment-method-config`,
  },
  cash_register: {
    info: `payment-client-service/api/cash-register`,
    detail: (idTenant: number | string) =>
      `payment-client-service/api/cash-register?tenant_id=${idTenant}`,
    closed: (idCashRegisterSession: number | string) =>
      `payment-client-service/api/cash-register-session/${idCashRegisterSession}/close`,
    movement: `payment-client-service/api/cash-register-movement`,
  },
  cash_register_session: {
    info: `payment-client-service/api/cash-register-session/open`,
    detail: (iduser: number | string) =>
      `payment-client-service/api/cash-register-session?session_status=open&user_id=${iduser}`,
  },
  cash_register_users: {
    detail: (idTenant: number | string) =>
      `payment-client-service/api/cash-register-session/available-users?tenant_id=${idTenant}`,
  },
  invenrtory: {
    detail: (idTenant: number | string, idWarehouse: number | string) =>
      `inventory-service/api/inventory-stock/summary?tenant_id=${idTenant}&warehouse_id=${idWarehouse}`,
  },
  dashboard: {
    detail: (idTenant: number | string) =>
      `inventory-service/api/inventory-stock/low-stock?tenant_id=${idTenant}`,
  },
  packaging: {
    detail: (idTenant: number | string, type: string) =>
      `inventory-service/api/product?tenant_id=${idTenant}&is_modifier=true&type=${type}`,
    info: `inventory-service/api/product`,
  },
  ingredient: {
    info: "inventory-service/api/product",
    detail: (idTenant: number | string, type: string) =>
      `inventory-service/api/product?tenant_id=${idTenant}&type=${type}`,
  },
  serviceProduct: {
    info: "inventory-service/api/product/full",
    detail: (idTenant: number | string, type: string) =>
      `inventory-service/api/product/full?tenant_id=${idTenant}&type=${type}`,
  },
  recipe: {
    info: "inventory-service/api/product/full",
    detail: (idTenant: number | string, type: string) =>
      `inventory-service/api/product/full?tenant_id=${idTenant}&type=${type}`,
  },
  kitchenTicket: {
    board: (idBranch: string | number) =>
      `payment-client-service/api/kitchen-ticket/board?branch_id=${idBranch}`,
    status: (idTicket: string | number) =>
      `payment-client-service/api/kitchen-ticket/${idTicket}/status`,
    orderPrint: (idOrder: string | number) =>
      `payment-client-service/api/kitchen-ticket/order/${idOrder}/print`,
  },
  prepStation: {
    info: "payment-client-service/api/prep-station/full",
    detail: (idTenant: string | number) =>
      `payment-client-service/api/prep-station/full?tenant_id=${idTenant}`,
    update: (idPrepStation: string | number) =>
      `payment-client-service/api/prep-station/full/${idPrepStation}`,
    remove: (idPrepStation: string | number) =>
      `payment-client-service/api/prep-station/${idPrepStation}`,
    byId: (idPrepStation: string | number) =>
      `payment-client-service/api/prep-station/full/${idPrepStation}`,
    board: (idBranch: string | number, prepStationIds: string) =>
      `payment-client-service/api/kitchen-ticket/board?branch_id=${idBranch}&prep_station_ids=${prepStationIds}`,
  },
  onboarding: {
    register: "user-service/api/user/admin",
  },
  businessType: {
    public: "module-service/api/business-type/public",
  },
  workspace: {
    create: "user-service/api/tenant",
    mine: (idUser: string | number) => `user-service/api/user/${idUser}/tenant`,
    members: (idTenant: string | number) =>
      `user-service/api/tenant/${idTenant}/member`,
    member: (idTenant: string | number, idUser: string | number) =>
      `user-service/api/tenant/${idTenant}/member/${idUser}`,
    removeMember: (idTenant: string | number, idUser: string | number) =>
      `user-service/api/tenant/${idTenant}/member/${idUser}/remove`,
    transferOwner: (idTenant: string | number) =>
      `user-service/api/tenant/${idTenant}/transfer-owner`,
  },
  announcement: {
    active: (idTenant: string | number, idUser: string | number, idRol?: string | number) =>
      `module-service/api/announcement/active?tenant_id=${idTenant}&user_id=${idUser}${idRol ? `&role_id=${idRol}` : ""}`,
    seen: (id: number, idTenant: string | number, idUser: string | number) =>
      `module-service/api/announcement/${id}/seen?tenant_id=${idTenant}&user_id=${idUser}`,
    click: (id: number, idTenant: string | number, idUser: string | number) =>
      `module-service/api/announcement/${id}/click?tenant_id=${idTenant}&user_id=${idUser}`,
  },
  moduleMenu: {
    detail: (idTenant: string | number, idRol?: string | number) =>
      `module-service/api/module/menu?tenant_id=${idTenant}${idRol ? `&role_id=${idRol}` : ""}`,
    settings: "module-service/api/tenant-module-setting",
    settingsByTenant: (idTenant: string | number) =>
      `module-service/api/tenant-module-setting?tenant_id=${idTenant}`,
  },
  billing: {
    publicPlans: (idBusinessType?: string | number) =>
      `payment-service/api/plan/public${idBusinessType ? `?business_type_id=${idBusinessType}` : ""}`,
    checkout: "payment-service/api/suscription/checkout",
    current: (idTenant: string | number) =>
      `payment-service/api/suscription/current?tenant_id=${idTenant}`,
    billingProfile: (idTenant: string | number) =>
      `payment-service/api/suscription/billing-profile?tenant_id=${idTenant}`,
    updateBillingProfile: "payment-service/api/suscription/billing-profile",
    registerCard: "payment-service/api/suscription/card",
    updateCard: (idSubscription: string | number) =>
      `payment-service/api/suscription/${idSubscription}/update-card`,
    changePlanPreview: (idSubscription: string | number) =>
      `payment-service/api/suscription/${idSubscription}/change-plan/preview`,
    changePlan: (idSubscription: string | number) =>
      `payment-service/api/suscription/${idSubscription}/change-plan`,
    pause: (idSubscription: string | number) =>
      `payment-service/api/suscription/${idSubscription}/pause`,
    resume: (idSubscription: string | number) =>
      `payment-service/api/suscription/${idSubscription}/resume`,
    cancel: (idSubscription: string | number) =>
      `payment-service/api/suscription/${idSubscription}/cancel`,
    usage: (idSubscription: string | number) =>
      `payment-service/api/suscription/${idSubscription}/usage`,
    limit: (key: "users" | "branches" | "warehouses", idTenant: string | number) =>
      `payment-service/api/suscription/limit/${key}?tenant_id=${idTenant}`,
  },
  addon: {
    available: (idTenant: string | number) =>
      `payment-service/api/addon/available?tenant_id=${idTenant}`,
    list: (idSubscription: string | number) =>
      `payment-service/api/suscription/${idSubscription}/addon`,
    preview: (idSubscription: string | number) =>
      `payment-service/api/suscription/${idSubscription}/addon/preview`,
    add: (idSubscription: string | number) =>
      `payment-service/api/suscription/${idSubscription}/addon`,
    quantity: (idSubscription: string | number, idAddon: string | number) =>
      `payment-service/api/suscription/${idSubscription}/addon/${idAddon}/quantity`,
    remove: (idSubscription: string | number, idAddon: string | number) =>
      `payment-service/api/suscription/${idSubscription}/addon/${idAddon}/remove`,
  },
};
