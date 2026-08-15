import { getLang } from "@/lib/i18n";
import RegisterForm from "./RegisterForm";

export default async function RegisterPage() {
  const lang = await getLang();
  return <RegisterForm lang={lang} />;
}
