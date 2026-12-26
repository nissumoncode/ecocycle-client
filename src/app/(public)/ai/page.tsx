import type { Metadata } from "next";
import { AiChatbot } from "@/features/ai";

export const metadata: Metadata = {
  title: "AI Waste Management Assistant",
  description:
    "Get general waste management guidance, recycling tips, and help understanding waste categories with the EcoCycle AI Assistant.",
};

export default function AiAssistantPage() {
  return <AiChatbot />;
}
