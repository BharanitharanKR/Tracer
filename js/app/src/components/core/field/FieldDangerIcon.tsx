import { Icon, Icons } from "@tracer/components/core/icon";

export const FieldDangerIcon = () => {
  return (
    <Icon color="danger" className="field__icon" svg={<Icons.CloseCircle />} />
  );
};
