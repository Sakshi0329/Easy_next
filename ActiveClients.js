import React, { useState, useEffect } from "react";
import axios from "axios";

const ActiveClients = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [activeTab, setActiveTab] = useState("approved");
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [counts, setCounts] = useState({ approved: 0, pending: 0 });
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [editingClient, setEditingClient] = useState(null);
  const [clientStatus, setClientStatus] = useState("pending");
  const [statusFilter, setStatusFilter] = useState("all");

  const [formData, setFormData] = useState({
    client_code: "",
    client_name: "",
    client_address: "",
    client_city: "",
    client_state: "",
    client_pincode: "",
    nature_business: "",
    expected_business: "",
    credit_limit: "",
    contact_person_name: "",
    contact_number: "",
    email_id: "",
    gst_state_code: "",
    gst_state: "",
    gst_number: "",
    client_logo: null,
    cgst_perc: "",
    sgst_perc: "",
    igst_perc: "",
    pro_cgst_perc: "",
    pro_sgst_perc: "",
    pro_igst_perc: "",
    approved: 0,
    status: "pending",
    walkin_customer: false,
    billing_from: "",
    billing_to: "",
    support_phone: "",
    generate_invoice: false,
    invoice_suffix: "",
    vendor_code: "",
    po_no: "",
    print_type: "",
    attach_invoice: false,
    company_name: "",
    country: "India",
    client_type: "regular",
  });

  useEffect(() => {
    fetchClients();
    fetchCounts();
  }, [activeTab, currentPage, statusFilter]);

  // Handle form input change
  const handleInputChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        type === "checkbox" ? checked : type === "file" ? files[0] : value,
    }));
  };

  // Handle status change
  const handleStatusChange = (e) => {
    const statusValue = e.target.value;
    setClientStatus(statusValue);
    setFormData((prev) => ({
      ...prev,
      status: statusValue,
      approved: statusValue === "approved" ? 1 : 0,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate required fields
    if (
      !formData.client_code ||
      !formData.client_name ||
      !formData.contact_number
    ) {
      alert("Client Code, Client Name, and Contact Number are required!");
      return;
    }

    try {
      const formDataToSend = new FormData();

      // Basic fields
      formDataToSend.append("client_code", formData.client_code);
      formDataToSend.append("client_name", formData.client_name);
      formDataToSend.append("client_address", formData.client_address || "");
      formDataToSend.append("client_city", formData.client_city || "");
      formDataToSend.append("client_state", formData.client_state || "");
      formDataToSend.append("client_pincode", formData.client_pincode || "");
      formDataToSend.append("contact_number", formData.contact_number);
      formDataToSend.append("email_id", formData.email_id || "");
      formDataToSend.append("approved", formData.approved ? "1" : "0");
      formDataToSend.append("status", formData.status);
      formDataToSend.append(
        "walkin_customer",
        formData.walkin_customer ? "1" : "0",
      );

      // Add additional fields
      formDataToSend.append("nature_business", formData.nature_business || "");
      formDataToSend.append(
        "expected_business",
        formData.expected_business || "",
      );
      formDataToSend.append("credit_limit", formData.credit_limit || "");
      formDataToSend.append(
        "contact_person_name",
        formData.contact_person_name || "",
      );
      formDataToSend.append("gst_state_code", formData.gst_state_code || "");
      formDataToSend.append("gst_state", formData.gst_state || "");
      formDataToSend.append("gst_number", formData.gst_number || "");

      // GST percentages
      formDataToSend.append("cgst_perc", formData.cgst_perc || "");
      formDataToSend.append("sgst_perc", formData.sgst_perc || "");
      formDataToSend.append("igst_perc", formData.igst_perc || "");
      formDataToSend.append("pro_cgst_perc", formData.pro_cgst_perc || "");
      formDataToSend.append("pro_sgst_perc", formData.pro_sgst_perc || "");
      formDataToSend.append("pro_igst_perc", formData.pro_igst_perc || "");

      // Additional info
      formDataToSend.append("company_name", formData.company_name || "");
      formDataToSend.append("support_phone", formData.support_phone || "");
      formDataToSend.append("vendor_code", formData.vendor_code || "");
      formDataToSend.append("po_no", formData.po_no || "");
      formDataToSend.append("invoice_suffix", formData.invoice_suffix || "");
      formDataToSend.append("print_type", formData.print_type || "");
      formDataToSend.append(
        "generate_invoice",
        formData.generate_invoice ? "1" : "0",
      );
      formDataToSend.append(
        "attach_invoice",
        formData.attach_invoice ? "1" : "0",
      );
      formDataToSend.append("country", formData.country || "India");
      formDataToSend.append("client_type", formData.client_type || "regular");

      // Add user ID fields as integers - ONLY for new clients
      if (!editingClient) {
        formDataToSend.append("created_by", "1");
      }
      // ALWAYS add modified_by for both create and update
      formDataToSend.append("modified_by", "1");

      if (formData.client_logo instanceof File) {
        formDataToSend.append("client_logo", formData.client_logo);
      }

      console.log("Sending form data to API...");
      console.log("Editing client?", editingClient);

      const apiUrl = editingClient
        ? `http://localhost:5000/api/clients/${editingClient.id}`
        : "http://localhost:5000/api/clients";

      const response = await axios({
        method: editingClient ? "PUT" : "POST",
        url: apiUrl,
        data: formDataToSend,
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (response.data.success) {
        alert(
          editingClient
            ? "Client updated successfully!"
            : "Client added successfully!",
        );
        setShowForm(false);
        setEditingClient(null);
        resetForm();
        fetchClients();
        fetchCounts();
      } else {
        alert("Error: " + (response.data.message || "Unknown error"));
      }
    } catch (error) {
      console.error("Error saving client:", error);
      console.error("Error details:", error.response?.data);
      alert(
        `Error saving client: ${error.response?.data?.message || error.message}`,
      );
    }
  };

  // Update the fetchClients function:
  const fetchClients = async (page = 1, search = "") => {
    try {
      setLoading(true);
      const response = await axios.get("http://localhost:5000/api/clients", {
        params: {
          page,
          limit: 10,
          status: statusFilter === "all" ? "" : statusFilter,
          search,
        },
      });

      console.log("Fetched clients:", response.data);

      if (response.data.success) {
        setClients(response.data.data.clients || []);
        setTotalPages(response.data.data.totalPages || 1);
        setCurrentPage(page);
      }
    } catch (error) {
      console.error("Error fetching clients:", error);
      console.error("Error response:", error.response?.data);
      setClients([]);
    } finally {
      setLoading(false);
    }
  };

  // Update the fetchCounts function:
  const fetchCounts = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5000/api/clients/counts",
      );
      console.log("Fetched counts:", response.data);
      if (response.data.success) {
        setCounts({
          approved: response.data.data.approved_count || 0,
          pending: response.data.data.pending_count || 0,
        });
      }
    } catch (error) {
      console.error("Error fetching counts:", error);
      console.error("Error response:", error.response?.data);
      setCounts({ approved: 0, pending: 0 });
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      client_code: "",
      client_name: "",
      client_address: "",
      client_city: "",
      client_state: "",
      client_pincode: "",
      nature_business: "",
      expected_business: "",
      credit_limit: "",
      contact_person_name: "",
      contact_number: "",
      email_id: "",
      gst_state_code: "",
      gst_state: "",
      gst_number: "",
      client_logo: null,
      cgst_perc: "",
      sgst_perc: "",
      igst_perc: "",
      pro_cgst_perc: "",
      pro_sgst_perc: "",
      pro_igst_perc: "",
      approved: 0,
      status: "pending",
      walkin_customer: false,
      billing_from: "",
      billing_to: "",
      support_phone: "",
      generate_invoice: false,
      invoice_suffix: "",
      vendor_code: "",
      po_no: "",
      print_type: "",
      attach_invoice: false,
      company_name: "",
      country: "India",
      client_type: "regular",
    });
    setClientStatus("pending");
  };

  // Edit client
  const handleEdit = (client) => {
    setEditingClient(client);
    setFormData({
      client_code: client.client_code,
      client_name: client.client_name,
      client_address: client.client_address,
      client_city: client.client_city,
      client_state: client.client_state,
      client_pincode: client.client_pincode,
      nature_business: client.nature_business,
      expected_business: client.expected_business,
      credit_limit: client.credit_limit,
      contact_person_name: client.contact_person_name,
      contact_number: client.contact_number,
      email_id: client.email_id,
      gst_state_code: client.gst_state_code,
      gst_state: client.gst_state,
      gst_number: client.gst_number,
      client_logo: null,
      cgst_perc: client.cgst_perc,
      sgst_perc: client.sgst_perc,
      igst_perc: client.igst_perc,
      pro_cgst_perc: client.pro_cgst_perc,
      pro_sgst_perc: client.pro_sgst_perc,
      pro_igst_perc: client.pro_igst_perc,
      approved: client.approved,
      status: client.status,
      walkin_customer: client.walkin_customer,
      billing_from: client.billing_from,
      billing_to: client.billing_to,
      support_phone: client.support_phone,
      generate_invoice: client.generate_invoice,
      invoice_suffix: client.invoice_suffix,
      vendor_code: client.vendor_code,
      po_no: client.po_no,
      print_type: client.print_type,
      attach_invoice: client.attach_invoice,
      company_name: client.company_name,
      country: client.country || "India",
      client_type: client.client_type || "regular",
    });
    setClientStatus(client.status || "pending");
    setShowForm(true);
  };

  // Delete client
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this client?")) {
      try {
        const response = await axios.delete(
          `http://localhost:5000/api/clients/${id}`,
        );
        if (response.data.success) {
          alert("Client deleted successfully!");
          fetchClients();
          fetchCounts();
        }
      } catch (error) {
        console.error("Error deleting client:", error);
        alert("Error deleting client.");
      }
    }
  };

  // Approve client
  const handleApprove = async (id) => {
    try {
      const response = await axios.put(
        `http://localhost:5000/api/clients/${id}/approve`,
      );
      if (response.data.success) {
        alert("Client approved successfully!");
        fetchClients();
        fetchCounts();
      }
    } catch (error) {
      console.error("Error approving client:", error);
      alert("Error approving client.");
    }
  };

  // Reject client
  const handleReject = async (id) => {
    try {
      const response = await axios.put(
        `http://localhost:5000/api/clients/${id}/reject`,
      );
      if (response.data.success) {
        alert("Client rejected successfully!");
        fetchClients();
        fetchCounts();
      }
    } catch (error) {
      console.error("Error rejecting client:", error);
      alert("Error rejecting client.");
    }
  };

  // Handle search
  const handleSearch = () => {
    fetchClients(1, searchTerm);
  };

  // Handle page change
  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      fetchClients(page, searchTerm);
    }
  };

  // Filter clients based on search
  const filteredClients = clients.filter(
    (client) =>
      client.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.client_code.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  // Handle status filter change
  const handleStatusFilterChange = (e) => {
    setStatusFilter(e.target.value);
    setCurrentPage(1);
  };

  return (
    <div className="p-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="mb-0 fw-bold text-gray-800">Active Clients</h4>
        <button
          className="btn btn-primary btn-sm d-flex align-items-center"
          onClick={() => {
            setEditingClient(null);
            resetForm();
            setShowForm(!showForm);
          }}
        >
          <i className={`ti ${showForm ? "ti-minus" : "ti-plus"} me-1`}></i>
          {showForm ? "Close Form" : "Click To Add New Client"}
        </button>
      </div>

      {/* Search Bar */}
      <div className="card border mb-4">
        <div className="card-body p-3">
          <div className="row align-items-center">
            <div className="col-md-4 mb-2 mb-md-0">
              <div className="input-group">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search Here..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                />
              </div>
            </div>
            <div className="col-md-3 mb-2 mb-md-0">
              <select
                className="form-select"
                value={statusFilter}
                onChange={handleStatusFilterChange}
              >
                <option value="all">All Status</option>
                <option value="approved">Approved</option>
                <option value="pending">Pending</option>
              </select>
            </div>
            <div className="col-md-5">
              <div className="d-flex flex-wrap gap-2">
                <button
                  className="btn btn-outline-secondary btn-sm"
                  onClick={handleSearch}
                >
                  <i className="ti ti-search me-1"></i> SEARCH
                </button>
                <button
                  className="btn btn-outline-secondary btn-sm"
                  onClick={() => {
                    setSearchTerm("");
                    setStatusFilter("all");
                    fetchClients();
                  }}
                >
                  <i className="ti ti-refresh me-1"></i> RESET
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add/Edit Client Form */}
      {showForm && (
        <div className="card border mb-4">
          <div className="card-body">
            <h5 className="mb-4 fw-bold">
              {editingClient ? "Edit Client" : "Add New Client"}
            </h5>
            <form onSubmit={handleSubmit}>
              {/* Basic Client Info Section */}
              <div className="mb-4">
                <h6 className="border-bottom pb-2 mb-3 fw-bold">
                  Basic Information
                </h6>
                <div className="row">
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label fw-bold">Client Code*</label>
                      <input
                        type="text"
                        name="client_code"
                        className="form-control"
                        placeholder="C157"
                        value={formData.client_code}
                        onChange={handleInputChange}
                        required
                        readOnly={!!editingClient}
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label fw-bold">Client Name*</label>
                      <input
                        type="text"
                        name="client_name"
                        className="form-control"
                        placeholder="Client Name"
                        value={formData.client_name}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label fw-bold">Address*</label>
                      <textarea
                        name="client_address"
                        className="form-control"
                        placeholder="Address"
                        value={formData.client_address}
                        onChange={handleInputChange}
                        required
                        rows="3"
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label fw-bold">City*</label>
                      <input
                        type="text"
                        name="client_city"
                        className="form-control"
                        placeholder="City"
                        value={formData.client_city}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label fw-bold">State*</label>
                      <input
                        type="text"
                        name="client_state"
                        className="form-control"
                        placeholder="State"
                        value={formData.client_state}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label fw-bold">Pincode*</label>
                      <input
                        type="text"
                        name="client_pincode"
                        className="form-control"
                        placeholder="Pincode"
                        value={formData.client_pincode}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label">Contact Person Name</label>
                      <input
                        type="text"
                        name="contact_person_name"
                        className="form-control"
                        placeholder="Contact Person Name"
                        value={formData.contact_person_name}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label fw-bold">
                        Contact Number*
                      </label>
                      <input
                        type="text"
                        name="contact_number"
                        className="form-control"
                        placeholder="Contact Number"
                        value={formData.contact_number}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label">Email ID</label>
                      <input
                        type="email"
                        name="email_id"
                        className="form-control"
                        placeholder="example@gmail.com"
                        value={formData.email_id}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label">Nature Of Business</label>
                      <input
                        type="text"
                        name="nature_business"
                        className="form-control"
                        placeholder="Nature Of Business"
                        value={formData.nature_business}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label">
                        Expected Business (Monthly)
                      </label>
                      <input
                        type="text"
                        name="expected_business"
                        className="form-control"
                        placeholder="Expected Business"
                        value={formData.expected_business}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label">Credit Limit</label>
                      <input
                        type="number"
                        name="credit_limit"
                        className="form-control"
                        placeholder="Credit Limit"
                        value={formData.credit_limit}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label">Client Logo</label>
                      <div className="input-group">
                        <input
                          type="file"
                          name="client_logo"
                          className="form-control"
                          onChange={handleInputChange}
                          accept="image/*"
                        />
                      </div>
                    </div>

                    {/* Status Dropdown */}
                    <div className="mb-3">
                      <label className="form-label fw-bold">Status*</label>
                      <select
                        name="status"
                        className="form-select"
                        value={clientStatus}
                        onChange={handleStatusChange}
                        required
                      >
                        <option value="pending">Pending</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                        <option value="inactive">Inactive</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* GST Information Section */}
              <div className="mb-4">
                <h6 className="border-bottom pb-2 mb-3 fw-bold">
                  GST Information
                </h6>
                <div className="row">
                  <div className="col-md-4">
                    <div className="mb-3">
                      <label className="form-label">GST State Code</label>
                      <input
                        type="text"
                        name="gst_state_code"
                        className="form-control"
                        value={formData.gst_state_code}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>

                  <div className="col-md-4">
                    <div className="mb-3">
                      <label className="form-label">GST State</label>
                      <input
                        type="text"
                        name="gst_state"
                        className="form-control"
                        value={formData.gst_state}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>

                  <div className="col-md-4">
                    <div className="mb-3">
                      <label className="form-label">GST Number</label>
                      <input
                        type="text"
                        name="gst_number"
                        className="form-control"
                        value={formData.gst_number}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                </div>

                <h6 className="border-bottom pb-2 mb-3 fw-bold mt-4">
                  GST Rates (%)
                </h6>
                <div className="row">
                  <div className="col-md-4">
                    <div className="mb-3">
                      <label className="form-label">Billing CGST(%)</label>
                      <input
                        type="number"
                        name="cgst_perc"
                        className="form-control"
                        placeholder="CGST %"
                        value={formData.cgst_perc}
                        onChange={handleInputChange}
                        step="0.01"
                      />
                    </div>
                  </div>

                  <div className="col-md-4">
                    <div className="mb-3">
                      <label className="form-label">Billing SGST(%)</label>
                      <input
                        type="number"
                        name="sgst_perc"
                        className="form-control"
                        placeholder="SGST %"
                        value={formData.sgst_perc}
                        onChange={handleInputChange}
                        step="0.01"
                      />
                    </div>
                  </div>

                  <div className="col-md-4">
                    <div className="mb-3">
                      <label className="form-label">Billing IGST(%)</label>
                      <input
                        type="number"
                        name="igst_perc"
                        className="form-control"
                        placeholder="IGST %"
                        value={formData.igst_perc}
                        onChange={handleInputChange}
                        step="0.01"
                      />
                    </div>
                  </div>
                </div>

                <div className="row">
                  <div className="col-md-4">
                    <div className="mb-3">
                      <label className="form-label">Product CGST(%)</label>
                      <input
                        type="number"
                        name="pro_cgst_perc"
                        className="form-control"
                        placeholder="Product CGST %"
                        value={formData.pro_cgst_perc}
                        onChange={handleInputChange}
                        step="0.01"
                      />
                    </div>
                  </div>

                  <div className="col-md-4">
                    <div className="mb-3">
                      <label className="form-label">Product SGST(%)</label>
                      <input
                        type="number"
                        name="pro_sgst_perc"
                        className="form-control"
                        placeholder="Product SGST %"
                        value={formData.pro_sgst_perc}
                        onChange={handleInputChange}
                        step="0.01"
                      />
                    </div>
                  </div>

                  <div className="col-md-4">
                    <div className="mb-3">
                      <label className="form-label">Product IGST(%)</label>
                      <input
                        type="number"
                        name="pro_igst_perc"
                        className="form-control"
                        placeholder="Product IGST %"
                        value={formData.pro_igst_perc}
                        onChange={handleInputChange}
                        step="0.01"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Additional Information Section */}
              <div className="mb-4">
                <h6 className="border-bottom pb-2 mb-3 fw-bold">
                  Additional Information
                </h6>
                <div className="row">
                  <div className="col-md-4">
                    <div className="mb-3">
                      <label className="form-label">Company Name</label>
                      <input
                        type="text"
                        name="company_name"
                        className="form-control"
                        placeholder="Company Name"
                        value={formData.company_name}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>

                  <div className="col-md-4">
                    <div className="mb-3">
                      <label className="form-label">Support Phone</label>
                      <input
                        type="text"
                        name="support_phone"
                        className="form-control"
                        placeholder="Support Phone"
                        value={formData.support_phone}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>

                  <div className="col-md-4">
                    <div className="mb-3">
                      <label className="form-label">Vendor Code</label>
                      <input
                        type="text"
                        name="vendor_code"
                        className="form-control"
                        placeholder="Vendor Code"
                        value={formData.vendor_code}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                </div>

                <div className="row">
                  <div className="col-md-4">
                    <div className="mb-3">
                      <label className="form-label">PO No</label>
                      <input
                        type="text"
                        name="po_no"
                        className="form-control"
                        placeholder="PO No"
                        value={formData.po_no}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>

                  <div className="col-md-4">
                    <div className="mb-3">
                      <label className="form-label">Invoice Suffix</label>
                      <input
                        type="text"
                        name="invoice_suffix"
                        className="form-control"
                        placeholder="Invoice Suffix"
                        value={formData.invoice_suffix}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>

                  <div className="col-md-4">
                    <div className="mb-3">
                      <label className="form-label">Print Type</label>
                      <select
                        name="print_type"
                        className="form-control"
                        value={formData.print_type}
                        onChange={handleInputChange}
                      >
                        <option value="">Select Print Type</option>
                        <option value="thermal">Thermal</option>
                        <option value="a4">A4</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="row">
                  <div className="col-md-4">
                    <div className="mb-3">
                      <div className="form-check">
                        <input
                          type="checkbox"
                          name="generate_invoice"
                          className="form-check-input"
                          id="generate_invoice"
                          checked={formData.generate_invoice}
                          onChange={handleInputChange}
                        />
                        <label
                          className="form-check-label"
                          htmlFor="generate_invoice"
                        >
                          Generate Invoice
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="col-md-4">
                    <div className="mb-3">
                      <div className="form-check">
                        <input
                          type="checkbox"
                          name="attach_invoice"
                          className="form-check-input"
                          id="attach_invoice"
                          checked={formData.attach_invoice}
                          onChange={handleInputChange}
                        />
                        <label
                          className="form-check-label"
                          htmlFor="attach_invoice"
                        >
                          Attach Invoice
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="col-md-4">
                    <div className="mb-3">
                      <div className="form-check">
                        <input
                          type="checkbox"
                          name="walkin_customer"
                          className="form-check-input"
                          id="walkin_customer"
                          checked={formData.walkin_customer}
                          onChange={handleInputChange}
                        />
                        <label
                          className="form-check-label"
                          htmlFor="walkin_customer"
                        >
                          Walk-in Customer
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="d-flex justify-content-end gap-2 mt-4">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setShowForm(false);
                    setEditingClient(null);
                    resetForm();
                  }}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingClient ? "Update Client" : "Submit"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="row mb-4">
        <div className="col-md-6 mb-3">
          <div
            className={`card border-0 ${statusFilter === "approved" ? "bg-primary" : "bg-secondary"} text-white cursor-pointer`}
            style={{ cursor: "pointer" }}
            onClick={() => setStatusFilter("approved")}
          >
            <div className="card-body py-3">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-title mb-1">Approved Clients</h6>
                  <h2 className="mb-0 fw-bold">{counts.approved}</h2>
                </div>
                <div className="fs-1">
                  <i className="ti ti-user-check"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div
            className={`card border-0 ${statusFilter === "pending" ? "bg-warning" : "bg-secondary"} text-white cursor-pointer`}
            style={{ cursor: "pointer" }}
            onClick={() => setStatusFilter("pending")}
          >
            <div className="card-body py-3">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-title mb-1">Pending Clients</h6>
                  <h2 className="mb-0 fw-bold">{counts.pending}</h2>
                </div>
                <div className="fs-1">
                  <i className="ti ti-user-exclamation"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">Loading clients...</p>
        </div>
      ) : (
        <>
          {/* Active Tab Indicator */}
          <div className="mb-3">
            <h5 className="fw-bold">
              {statusFilter === "all"
                ? "All Clients"
                : statusFilter === "approved"
                  ? "Approved Clients"
                  : "Pending Clients"}
              <span className="badge bg-primary ms-2">
                {filteredClients.length}
              </span>
            </h5>
          </div>

          {/* Clients Grid */}
          <div className="row">
            {filteredClients.length > 0 ? (
              filteredClients.map((client) => (
                <div key={client.id} className="col-lg-6 col-md-12 mb-4">
                  <div
                    className={`card h-100 ${client.approved ? "border-success" : "border-warning"}`}
                  >
                    <div className="card-body d-flex flex-column">
                      {/* Card Header */}
                      <div className="d-flex justify-content-between align-items-start mb-3">
                        <div className="d-flex align-items-center">
                          <i
                            className={`ti ti-circle ${client.approved ? "text-success" : "text-warning"} fs-5 me-2`}
                          ></i>
                          <h5 className="fw-bold text-primary mb-0">
                            {client.client_code} / {client.client_name}
                          </h5>
                        </div>
                        <span
                          className={`badge ${
                            client.status === "approved"
                              ? "bg-success"
                              : client.status === "pending"
                                ? "bg-warning"
                                : client.status === "rejected"
                                  ? "bg-danger"
                                  : "bg-secondary"
                          }`}
                        >
                          {client.status
                            ? client.status.charAt(0).toUpperCase() +
                              client.status.slice(1)
                            : "Unknown"}
                        </span>
                      </div>

                      {/* Client Logo Section */}
                      <div className="text-center mb-3">
                        <div
                          className="border rounded bg-light p-2 mb-2"
                          style={{ height: "80px" }}
                        >
                          {client.client_logo ? (
                            <img
                              src={`http://localhost:5000/uploads/${client.client_logo}`}
                              alt="Client Logo"
                              style={{ maxHeight: "100%", maxWidth: "100%" }}
                            />
                          ) : (
                            <div className="d-flex align-items-center justify-content-center h-100">
                              <span className="text-muted">CLIENT LOGO</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Client Details */}
                      <div className="mb-3 flex-grow-1">
                        {client.contact_number && (
                          <div className="d-flex align-items-center mb-2">
                            <i className="ti ti-phone text-muted me-2"></i>
                            <span className="fw-medium">
                              {client.contact_number}
                            </span>
                          </div>
                        )}

                        {client.email_id && (
                          <div className="d-flex align-items-center mb-2">
                            <i className="ti ti-mail text-muted me-2"></i>
                            <span className="fw-medium">{client.email_id}</span>
                          </div>
                        )}

                        {client.client_address && (
                          <div className="d-flex align-items-start mb-2">
                            <i className="ti ti-map-pin text-muted me-2 mt-1"></i>
                            <span className="text-muted">
                              <strong>Address:</strong> {client.client_address}
                            </span>
                          </div>
                        )}

                        {client.client_city && client.client_state && (
                          <div className="d-flex align-items-center mb-2">
                            <i className="ti ti-building text-muted me-2"></i>
                            <span className="text-muted">
                              {client.client_city}, {client.client_state} -{" "}
                              {client.client_pincode}
                            </span>
                          </div>
                        )}

                        {client.gst_number && (
                          <div className="d-flex align-items-center mb-2">
                            <i className="ti ti-receipt text-muted me-2"></i>
                            <span className="text-muted">
                              <strong>GST:</strong> {client.gst_number}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Credit Limit and Status */}
                      <div className="mt-2 pt-3 border-top">
                        <div className="row">
                          <div className="col-6">
                            <div className="mb-2">
                              <strong>Credit Limit:</strong> ₹
                              {client.credit_limit || "Not Set"}
                            </div>
                          </div>
                          <div className="col-6">
                            <div className="mb-2">
                              <strong>Status:</strong>{" "}
                              {client.status || "Not Set"}
                            </div>
                          </div>
                        </div>
                        <div className="row">
                          <div className="col-6">
                            <div className="mb-2">
                              <strong>Created:</strong>{" "}
                              {new Date(client.created_on).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="d-flex justify-content-end gap-2 mt-3 pt-3 border-top">
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => {
                            // View details logic
                            alert(
                              `Client Details:\n\nCode: ${client.client_code}\nName: ${client.client_name}\nEmail: ${client.email_id}\nPhone: ${client.contact_number}\nStatus: ${client.status}`,
                            );
                          }}
                        >
                          <i className="ti ti-eye me-1"></i> View
                        </button>
                        <button
                          className="btn btn-sm btn-outline-secondary"
                          onClick={() => handleEdit(client)}
                        >
                          <i className="ti ti-edit me-1"></i> Edit
                        </button>
                        {client.status === "pending" && (
                          <>
                            <button
                              className="btn btn-sm btn-outline-success"
                              onClick={() => handleApprove(client.id)}
                            >
                              <i className="ti ti-check me-1"></i> Approve
                            </button>
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => handleReject(client.id)}
                            >
                              <i className="ti ti-x me-1"></i> Reject
                            </button>
                          </>
                        )}
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDelete(client.id)}
                        >
                          <i className="ti ti-trash me-1"></i> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-12">
                <div className="alert alert-info text-center">
                  <i className="ti ti-info-circle me-2"></i>
                  No {statusFilter === "all" ? "" : statusFilter + " "}clients
                  found
                </div>
              </div>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="d-flex justify-content-between align-items-center mt-4 pt-3 border-top">
              <div className="text-muted">
                Showing page {currentPage} of {totalPages} •{" "}
                {filteredClients.length} clients
              </div>
              <div>
                <button
                  className="btn btn-sm btn-outline-secondary me-1"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  <i className="ti ti-chevron-left"></i> Previous
                </button>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }

                  return (
                    <button
                      key={pageNum}
                      className={`btn btn-sm me-1 ${currentPage === pageNum ? "btn-primary" : "btn-outline-secondary"}`}
                      onClick={() => handlePageChange(pageNum)}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                <button
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  Next <i className="ti ti-chevron-right"></i>
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ActiveClients;
