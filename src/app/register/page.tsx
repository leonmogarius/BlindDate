import type { Metadata } from "next";
import RegisterForm from "@/components/register/RegisterForm";

export const metadata: Metadata = {
  title: "Reserve your evening — Blind Date at Bona Ventura",
  description:
    "A warm, private way to join the Blind Date evening at Bona Ventura Skybar, Tanjung Pinang. Your photo becomes a charming masked avatar; your name stays yours.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
