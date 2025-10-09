import { NavigationTabs } from "../NavigationTabs";
import { useState } from "react";

export default function NavigationTabsExample() {
  const [activeTab, setActiveTab] = useState("home");
  
  const handlePanicClick = () => {
    console.log("Panic button clicked");
  };
  
  return <NavigationTabs activeTab={activeTab} onTabChange={setActiveTab} onPanicClick={handlePanicClick} />;
}
