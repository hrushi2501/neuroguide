import { useState } from "react";
import { User, UserPlus, DollarSign, LogOut, Mail, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { localStorageManager } from "@/lib/localStorage";
import { useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { Profile } from "@shared/schema";

export function ProfileMenu() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [showAddContact, setShowAddContact] = useState(false);
  const [showUpdateIncome, setShowUpdateIncome] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);

  const [contactForm, setContactForm] = useState({
    name: "",
    relation: "",
    phone: "",
    email: "",
  });

  const [incomeForm, setIncomeForm] = useState("");

  const handleLogout = () => {
    logout();
    setLocation("/login");
  };

  const handleOpenAddContact = () => {
    setShowAddContact(true);
  };

  const handleOpenUpdateIncome = () => {
    const profileData = localStorageManager.getProfile();
    setProfile(profileData);
    setIncomeForm(profileData?.baselineIncome || "");
    setShowUpdateIncome(true);
  };

  const handleAddContact = async () => {
    if (!contactForm.name || !contactForm.phone) {
      toast({
        title: "Missing Information",
        description: "Please enter name and phone number",
        variant: "destructive",
      });
      return;
    }

    try {
      await apiRequest("/api/emergency-contacts", "POST", {
        userId: user?.id,
        ...contactForm,
      });

      // Update localStorage
      const allContacts = localStorageManager.getEmergencyContacts();
      const newContact = {
        id: `contact_${Date.now()}`,
        userId: user?.id || "",
        ...contactForm,
        methodPreference: null,
        createdAt: new Date(),
      };
      localStorageManager.setEmergencyContacts([...allContacts, newContact]);

      toast({
        title: "Contact Added",
        description: "Emergency contact added successfully",
      });

      setContactForm({ name: "", relation: "", phone: "", email: "" });
      setShowAddContact(false);
      
      // Invalidate queries
      queryClient.invalidateQueries({ queryKey: ["/api/emergency-contacts"] });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message || "Failed to add contact",
        variant: "destructive",
      });
    }
  };

  const handleUpdateIncome = async () => {
    const newIncome = parseFloat(incomeForm);
    if (isNaN(newIncome) || newIncome < 0) {
      toast({
        title: "Invalid Input",
        description: "Please enter a valid positive number",
        variant: "destructive",
      });
      return;
    }

    try {
      // Update via API
      await apiRequest("/api/profile", "PATCH", {
        userId: user?.id,
        baselineIncome: incomeForm,
      });

      // Update in localStorage
      const profileData = localStorageManager.getProfile();
      if (profileData) {
        const updated = { ...profileData, baselineIncome: incomeForm };
        localStorageManager.setProfile(updated);
      }
        
      toast({
        title: "Income Updated",
        description: "Your monthly salary has been updated",
      });
        
      setShowUpdateIncome(false);
        
      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message || "Failed to update income",
        variant: "destructive",
      });
    }
  };

  if (!user) return null;

  const profileData = localStorageManager.getProfile();

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="hover:bg-primary/10 rounded-full transition-colors"
            data-testid="button-profile-menu"
            aria-label="Profile menu"
          >
            <User className="h-5 w-5 text-primary" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-72">
          <DropdownMenuLabel>
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-medium leading-none">{user.username}</p>
              <p className="text-xs text-muted-foreground">{user.email}</p>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          
          {/* Profile Info */}
          <div className="px-2 py-3 space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <DollarSign className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Monthly Salary:</span>
              <span className="font-medium">${parseFloat(profileData?.baselineIncome || "0").toFixed(2)}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Joined:</span>
              <span className="font-medium">
                {profileData?.createdAt ? new Date(profileData.createdAt).toLocaleDateString() : "N/A"}
              </span>
            </div>
          </div>

          <DropdownMenuSeparator />
          
          {/* Actions */}
          <DropdownMenuItem onClick={handleOpenAddContact} data-testid="menuitem-add-contact">
            <UserPlus className="h-4 w-4 mr-2" />
            Add Emergency Contact
          </DropdownMenuItem>
          
          <DropdownMenuItem onClick={handleOpenUpdateIncome} data-testid="menuitem-update-income">
            <DollarSign className="h-4 w-4 mr-2" />
            Update Income
          </DropdownMenuItem>

          <DropdownMenuSeparator />
          
          <DropdownMenuItem 
            onClick={handleLogout} 
            className="text-destructive focus:text-destructive"
            data-testid="menuitem-logout"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Add Contact Dialog */}
      <Dialog open={showAddContact} onOpenChange={setShowAddContact}>
        <DialogContent data-testid="dialog-add-contact">
          <DialogHeader>
            <DialogTitle>Add Emergency Contact</DialogTitle>
            <DialogDescription>
              Add a trusted person to contact during panic moments
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="contact-name">Name *</Label>
              <Input
                id="contact-name"
                value={contactForm.name}
                onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                placeholder="John Doe"
                data-testid="input-contact-name"
              />
            </div>
            <div>
              <Label htmlFor="contact-relation">Relation</Label>
              <Input
                id="contact-relation"
                value={contactForm.relation}
                onChange={(e) => setContactForm({ ...contactForm, relation: e.target.value })}
                placeholder="Friend, Family, etc."
                data-testid="input-contact-relation"
              />
            </div>
            <div>
              <Label htmlFor="contact-phone">Phone *</Label>
              <Input
                id="contact-phone"
                type="tel"
                value={contactForm.phone}
                onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                placeholder="+1234567890"
                data-testid="input-contact-phone"
              />
            </div>
            <div>
              <Label htmlFor="contact-email">Email (optional)</Label>
              <Input
                id="contact-email"
                type="email"
                value={contactForm.email}
                onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                placeholder="john@example.com"
                data-testid="input-contact-email"
              />
            </div>
            <div className="flex gap-2 justify-end pt-4">
              <Button
                variant="outline"
                onClick={() => setShowAddContact(false)}
                data-testid="button-cancel-contact"
              >
                Cancel
              </Button>
              <Button onClick={handleAddContact} data-testid="button-save-contact">
                Add Contact
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Update Income Dialog */}
      <Dialog open={showUpdateIncome} onOpenChange={setShowUpdateIncome}>
        <DialogContent data-testid="dialog-update-income">
          <DialogHeader>
            <DialogTitle>Update Monthly Salary</DialogTitle>
            <DialogDescription>
              Update your monthly salary to keep your budget forecasts accurate
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="income-amount">Monthly Salary ($)</Label>
              <Input
                id="income-amount"
                type="number"
                step="0.01"
                value={incomeForm}
                onChange={(e) => setIncomeForm(e.target.value)}
                placeholder="3500.00"
                data-testid="input-income-amount"
              />
            </div>
            <div className="flex gap-2 justify-end pt-4">
              <Button
                variant="outline"
                onClick={() => setShowUpdateIncome(false)}
                data-testid="button-cancel-income"
              >
                Cancel
              </Button>
              <Button onClick={handleUpdateIncome} data-testid="button-save-income">
                Update Salary
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
