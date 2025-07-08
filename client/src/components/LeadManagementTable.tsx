import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  Plus, 
  Edit, 
  Trash2, 
  Phone, 
  Mail, 
  Building, 
  Calendar,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Save,
  X,
  CheckCircle
} from "lucide-react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { format } from "date-fns";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import AddLeadModal from "./modals/AddLeadModal";
import EditLeadModal from "./modals/EditLeadModal";
import DeleteConfirmModal from "./modals/DeleteConfirmModal";
import type { Lead } from "@shared/schema";
import { isUnauthorizedError } from "@/lib/authUtils";
import PartyPopperAnimation from "@/components/PartyPopperAnimation";

type SortDirection = "asc" | "desc" | null;

interface SortConfig {
  key: keyof Lead | null;
  direction: SortDirection;
}

export default function LeadManagementTable() {
  const [showAddLead, setShowAddLead] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [deletingLead, setDeletingLead] = useState<Lead | null>(null);
  const [editingFollowUp, setEditingFollowUp] = useState<{ [key: number]: boolean }>({});
  const [followUpDates, setFollowUpDates] = useState<{ [key: number]: string }>({});
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: "createdAt", direction: "desc" });
  const [showFollowUpSection, setShowFollowUpSection] = useState(false);
  const [showPartyPopper, setShowPartyPopper] = useState(false);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: leads = [], isLoading: leadsLoading } = useQuery<Lead[]>({
    queryKey: ["/api/leads"],
    retry: false,
  });

  const { data: followUps = [], isLoading: followUpsLoading } = useQuery({
    queryKey: ["/api/follow-ups"],
    retry: false,
  });

  const deleteLeadMutation = useMutation({
    mutationFn: async (id: number) => {
      const leadRow = document.querySelector(`[data-lead-id="${id}"]`);
      if (leadRow) {
        await new Promise(resolve => {
          gsap.to(leadRow, {
            scale: 0.8,
            opacity: 0,
            y: -20,
            duration: 0.3,
            ease: "power2.inOut",
            onComplete: resolve
          });
        });
      }
      
      await apiRequest("DELETE", `/api/leads/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/leads"] });
      toast({
        title: "Success",
        description: "Lead deleted successfully",
      });
      setDeletingLead(null);
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateFollowUpMutation = useMutation({
    mutationFn: async ({ id, followUpDate }: { id: number; followUpDate: string }) => {
      return apiRequest("PUT", `/api/leads/${id}`, { followUpDate });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/leads"] });
      toast({
        title: "Success",
        description: "Follow-up date updated successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const convertToOrderMutation = useMutation({
    mutationFn: async (leadId: number) => {
      const res = await apiRequest("PUT", `/api/leads/${leadId}`, { status: "won" });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/leads"] });
      setShowPartyPopper(true);
      toast({
        title: "🎉 Lead Converted!",
        description: "Congratulations! Lead has been successfully converted to an order.",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message || "Failed to convert lead",
        variant: "destructive",
      });
    },
  });

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case "new":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
      case "contacted":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
      case "quoted":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200";
      case "won":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "lost":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
    }
  };

  const handleSort = (key: keyof Lead) => {
    let direction: SortDirection = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key: keyof Lead) => {
    if (sortConfig.key !== key) {
      return <ArrowUpDown className="w-4 h-4" />;
    }
    return sortConfig.direction === "asc" ? 
      <ArrowUp className="w-4 h-4" /> : 
      <ArrowDown className="w-4 h-4" />;
  };

  const sortedLeads = [...leads].sort((a, b) => {
    if (!sortConfig.key) return 0;
    
    const aValue = a[sortConfig.key];
    const bValue = b[sortConfig.key];
    
    if (aValue === null || aValue === undefined) return 1;
    if (bValue === null || bValue === undefined) return -1;
    
    if (sortConfig.direction === "asc") {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  const handleEditFollowUp = (leadId: number, currentDate: string | null) => {
    setEditingFollowUp({ ...editingFollowUp, [leadId]: true });
    setFollowUpDates({ ...followUpDates, [leadId]: currentDate || "" });
  };

  const handleSaveFollowUp = (leadId: number) => {
    const newDate = followUpDates[leadId];
    updateFollowUpMutation.mutate({ id: leadId, followUpDate: newDate });
    setEditingFollowUp({ ...editingFollowUp, [leadId]: false });
  };

  const handleCancelFollowUp = (leadId: number) => {
    setEditingFollowUp({ ...editingFollowUp, [leadId]: false });
    setFollowUpDates({ ...followUpDates, [leadId]: "" });
  };

  const urgentFollowUps = leads.filter(lead => {
    if (!lead.followUpDate) return false;
    const today = new Date();
    const followUpDate = new Date(lead.followUpDate);
    return followUpDate <= today;
  });

  if (leadsLoading) {
    return <div className="flex justify-center items-center h-64">Loading leads...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        className="flex justify-between items-center"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Lead Management</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Track and manage potential customers with advanced follow-up system
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setShowFollowUpSection(!showFollowUpSection)}
            className="bg-amber-50 hover:bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900 dark:hover:bg-amber-800 dark:text-amber-200"
          >
            <Calendar className="w-4 h-4 mr-2" />
            Follow-ups ({urgentFollowUps.length})
          </Button>
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button 
              onClick={() => setShowAddLead(true)}
              className="bg-primary hover:bg-primary/90 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Lead
            </Button>
          </motion.div>
        </div>
      </motion.div>

      {/* Follow-up Section */}
      {showFollowUpSection && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="bg-gradient-to-r from-amber-50 to-yellow-50 dark:from-amber-900 dark:to-yellow-900 border-amber-200 dark:border-amber-700">
            <CardHeader>
              <CardTitle className="flex items-center text-amber-700 dark:text-amber-200">
                <Calendar className="w-5 h-5 mr-2" />
                Urgent Follow-ups
              </CardTitle>
              <CardDescription className="text-amber-600 dark:text-amber-300">
                Leads that require immediate attention
              </CardDescription>
            </CardHeader>
            <CardContent>
              {urgentFollowUps.length === 0 ? (
                <p className="text-amber-600 dark:text-amber-300">No urgent follow-ups at the moment</p>
              ) : (
                <div className="space-y-3">
                  {urgentFollowUps.map((lead) => (
                    <div
                      key={lead.id}
                      className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg border border-amber-200 dark:border-amber-700"
                    >
                      <div className="flex items-center space-x-3">
                        <Building className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">{lead.companyName}</p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{lead.contactPerson}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className="text-amber-700 border-amber-300 dark:text-amber-200">
                          Due: {format(new Date(lead.followUpDate!), "MMM dd, yyyy")}
                        </Badge>
                        <Button size="sm" variant="outline">
                          <Phone className="w-3 h-3 mr-1" />
                          Call
                        </Button>
                        <Button size="sm" variant="outline">
                          <Mail className="w-3 h-3 mr-1" />
                          Email
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Leads Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <Card className="bg-white dark:bg-gray-800">
          <CardHeader>
            <CardTitle className="text-lg">All Leads</CardTitle>
            <CardDescription>
              Comprehensive view of all leads with creation dates and follow-up tracking
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead 
                    className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700"
                    onClick={() => handleSort("companyName")}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Company</span>
                      {getSortIcon("companyName")}
                    </div>
                  </TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Route</TableHead>
                  <TableHead 
                    className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700"
                    onClick={() => handleSort("createdAt")}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Created</span>
                      {getSortIcon("createdAt")}
                    </div>
                  </TableHead>
                  <TableHead 
                    className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700"
                    onClick={() => handleSort("followUpDate")}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Follow-up</span>
                      {getSortIcon("followUpDate")}
                    </div>
                  </TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedLeads.map((lead) => (
                  <TableRow 
                    key={lead.id} 
                    data-lead-id={lead.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Building className="w-4 h-4 text-primary" />
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">{lead.companyName}</p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{lead.contactPerson}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                          <Phone className="w-3 h-3 mr-1" />
                          {lead.phone}
                        </div>
                        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                          <Mail className="w-3 h-3 mr-1" />
                          {lead.email}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(lead.status || "")}>
                        {lead.status || "New"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {lead.shipperCity && lead.shipperState && (
                          <div>
                            <span className="font-medium text-blue-600 dark:text-blue-400">Shipper:</span> {lead.shipperCity}, {lead.shipperState}
                          </div>
                        )}
                        {lead.consigneeCity && lead.consigneeState && (
                          <div className="text-gray-500 dark:text-gray-400">
                            <span className="font-medium text-green-600 dark:text-green-400">Consignee:</span> {lead.consigneeCity}, {lead.consigneeState}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        {lead.createdAt ? format(new Date(lead.createdAt), "MMM dd, yyyy") : "N/A"}
                      </div>
                    </TableCell>
                    <TableCell>
                      {editingFollowUp[lead.id] ? (
                        <div className="flex items-center space-x-2">
                          <Input
                            type="date"
                            value={followUpDates[lead.id] || ""}
                            onChange={(e) => setFollowUpDates({ ...followUpDates, [lead.id]: e.target.value })}
                            className="w-32"
                          />
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleSaveFollowUp(lead.id)}
                          >
                            <Save className="w-3 h-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleCancelFollowUp(lead.id)}
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-2">
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            {lead.followUpDate ? format(new Date(lead.followUpDate), "MMM dd, yyyy") : "Not set"}
                          </span>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleEditFollowUp(lead.id, lead.followUpDate)}
                          >
                            <Edit className="w-3 h-3" />
                          </Button>
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setEditingLead(lead)}
                          className="text-blue-600 hover:text-blue-700 border-blue-200 hover:bg-blue-50"
                          title="Edit Lead"
                        >
                          <Edit className="w-3 h-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => convertToOrderMutation.mutate(lead.id)}
                          disabled={convertToOrderMutation.isPending || lead.status === "won"}
                          className="text-green-600 hover:text-green-700 border-green-200 hover:bg-green-50"
                          title="Convert to Order"
                        >
                          <CheckCircle className="w-3 h-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setDeletingLead(lead)}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </motion.div>

      {/* Modals */}
      <AddLeadModal
        open={showAddLead}
        onOpenChange={setShowAddLead}
      />

      {editingLead && (
        <EditLeadModal
          isOpen={!!editingLead}
          onClose={() => setEditingLead(null)}
          lead={editingLead}
        />
      )}

      <DeleteConfirmModal
        open={!!deletingLead}
        onOpenChange={(open) => !open && setDeletingLead(null)}
        onConfirm={() => deletingLead && deleteLeadMutation.mutate(deletingLead.id)}
        title="Delete Lead"
        description={`Are you sure you want to delete the lead "${deletingLead?.companyName}"? This action cannot be undone.`}
        isLoading={deleteLeadMutation.isPending}
      />
      
      <PartyPopperAnimation 
        isVisible={showPartyPopper} 
        onComplete={() => setShowPartyPopper(false)} 
      />
    </div>
  );
}