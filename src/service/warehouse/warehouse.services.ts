import { get, post, put, remove } from "@/apis";
import { ENDPOINT } from "@/lib";
import { ensureLimit } from "@/src/service/billing/limit.services";
import { useAuthStore } from "@/src/store";
import {
    Warehouse,
    WarehousePayload,
} from "@/src/types/warehouse/warehouse.types";

export async function warehouseFn() {
  const { claims } = useAuthStore.getState();
  if (!claims) {
    throw new Error();
  }
  const response = await get<Warehouse[]>(
    ENDPOINT.warehouse.detail(claims?.tenant_id),
  );
  if (response.code !== "200") {
    throw new Error(response.message);
  }

  return response.data;
}

export async function PostWarehouse(data: WarehousePayload) {
  await ensureLimit("warehouses");
  const response = await post<WarehousePayload>(ENDPOINT.warehouse.info, data);
  if (response.code !== "201") {
    throw new Error(response.message);
  }

  return response.data;
}

export async function PutWarehouse({
  id,
  data,
}: {
  id: number;
  data: WarehousePayload;
}) {
  const response = await put<WarehousePayload>(
    ENDPOINT.warehouse.info + "/" + id,
    data,
  );

  if (response.code !== "200") {
    throw new Error(response.message);
  }

  return response.data;
}

export async function DeleteWarehouse(IdCategorie: string | number) {
  const response = await remove<WarehousePayload>(
    ENDPOINT.warehouse.info + "/" + IdCategorie,
  );

  if (response.code !== "200") {
    throw new Error(response.message);
  }

  return response.data;
}
