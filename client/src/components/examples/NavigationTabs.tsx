import { NavigationTabs } from "../NavigationTabs";
import { useState } from "react";

export default function NavigationTabsExample() {
  const [activeTab, setActiveTab] = useState("home");
  
  return <NavigationTabs activeTab={activeTab} onTabChange={setActiveTab} />;
}
