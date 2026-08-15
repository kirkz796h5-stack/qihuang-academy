import { getLang } from "@/lib/i18n";
import LoginForm from "./LoginForm";

export default async function LoginPage() {
  const lang = await getLang();
  return <LoginForm lang={lang} />;
}
