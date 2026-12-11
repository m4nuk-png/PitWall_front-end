import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function Campo({
  id,
  rotulo,
  ...props
}: { id: string; rotulo: string } & React.ComponentProps<"input">) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{rotulo}</Label>
      <Input id={id} name={id} {...props} />
    </div>
  );
}
