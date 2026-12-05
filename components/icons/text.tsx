import { Icon, type IconProps } from "./icon";

export function TextIcon(props: IconProps) {
  return <Icon {...props}><path d="M5 6V5h14v1" /><path d="M12 5v14" /><path d="M9 19h6" /></Icon>;
}
