import type { SecretOwnerFilterOptions } from "@tracer/constants";

export type SecretFormParams = {
  key: string;
  value: string;
};

export type SecretOwnerFilter = (typeof SecretOwnerFilterOptions)[number]["id"];
