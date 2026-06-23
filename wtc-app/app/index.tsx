import { hasCurrentSession } from "@/lib/session";
import { Redirect } from "expo-router";

export default function IndexScreen() {
  return <Redirect href={hasCurrentSession() ? "/messages" : "/login"} />;
}
