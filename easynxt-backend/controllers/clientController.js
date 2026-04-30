const clientModel = require('../models/client.model');
const multer = require('multer');

// Configure multer
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/');
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + '-' + file.originalname);
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }
}).single('client_logo');

class ClientController {
    // Create client
    async createClient(req, res) {
        console.log('📝 createClient called');
        
        upload(req, res, async (err) => {
            if (err) {
                console.error('Multer error:', err);
                return res.status(400).json({
                    success: false,
                    message: 'File upload error',
                    error: err.message
                });
            }

            try {
                console.log('✅ Upload completed');
                console.log('📎 File uploaded:', req.file);
                console.log('📦 Form data:', req.body);

                // Prepare client data
                const clientData = {
                    client_code: req.body.client_code || '',
                    client_name: req.body.client_name || '',
                    client_address: req.body.client_address || '',
                    client_city: req.body.client_city || '',
                    client_state: req.body.client_state || '',
                    client_pincode: req.body.client_pincode || '',
                    contact_number: req.body.contact_number || '',
                    email_id: req.body.email_id || '',
                    nature_business: req.body.nature_business || '',
                    expected_business: req.body.expected_business || '',
                    credit_limit: req.body.credit_limit || 0,
                    contact_person_name: req.body.contact_person_name || '',
                    gst_state_code: req.body.gst_state_code || '',
                    gst_state: req.body.gst_state || '',
                    gst_number: req.body.gst_number || '',
                    cgst_perc: req.body.cgst_perc || 0,
                    sgst_perc: req.body.sgst_perc || 0,
                    igst_perc: req.body.igst_perc || 0,
                    pro_cgst_perc: req.body.pro_cgst_perc || 0,
                    pro_sgst_perc: req.body.pro_sgst_perc || 0,
                    pro_igst_perc: req.body.pro_igst_perc || 0,
                    company_name: req.body.company_name || '',
                    support_phone: req.body.support_phone || '',
                    vendor_code: req.body.vendor_code || '',
                    po_no: req.body.po_no || '',
                    invoice_suffix: req.body.invoice_suffix || '',
                    print_type: req.body.print_type || '',
                    generate_invoice: req.body.generate_invoice === '1' ? 1 : 0,
                    attach_invoice: req.body.attach_invoice === '1' ? 1 : 0,
                    walkin_customer: req.body.walkin_customer === '1' ? 1 : 0,
                    approved: req.body.approved === '1' ? 1 : 0,
                    status: req.body.status || 'pending',
                    country: req.body.country || 'India',
                    client_type: req.body.client_type || 'regular',
                    created_by: parseInt(req.body.created_by) || 1,
                    modified_by: parseInt(req.body.modified_by) || 1
                };
                
                // Add file info if uploaded
                if (req.file) {
                    clientData.client_logo = req.file.filename;
                    console.log('📸 Logo filename:', req.file.filename);
                }
                
                // Check if client code already exists
                const existingClient = await clientModel.getClientByCode(clientData.client_code);
                if (existingClient) {
                    return res.status(400).json({
                        success: false,
                        message: 'Client code already exists'
                    });
                }
                
                // Create client in database
                console.log('💾 Saving to database...');
                console.log('📤 Data being sent to model:', clientData);
                
                const newClient = await clientModel.createClient(clientData);
                console.log('✅ Client saved to database:', newClient);
                
                res.status(201).json({
                    success: true,
                    message: 'Client created successfully',
                    data: newClient
                });
                
            } catch (error) {
                console.error('❌ Error in createClient:', error);
                console.error('❌ Full error stack:', error.stack);
                res.status(500).json({
                    success: false,
                    message: 'Error creating client',
                    error: error.message
                });
            }
        });
    }

    // Get all clients
    async getAllClients(req, res) {
        try {
            console.log('📝 getAllClients called');
            
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const status = req.query.status || '';
            const search = req.query.search || '';

            const filters = {};
            if (search) {
                filters.search = search;
            }

            console.log('📋 Fetching from database with params:', {
                page, limit, status, search
            });
            
            const result = await clientModel.getAllClients(page, limit, filters, status);
            console.log('✅ Database result:', result);
            
            res.status(200).json({
                success: true,
                message: 'Clients retrieved successfully',
                data: result
            });
            
        } catch (error) {
            console.error('❌ Error in getAllClients:', error);
            res.status(500).json({
                success: false,
                message: 'Error retrieving clients',
                error: error.message
            });
        }
    }

    // Get client counts
    async getClientCounts(req, res) {
        try {
            console.log('📝 getClientCounts called');
            
            const counts = await clientModel.getClientCounts();
            console.log('✅ Database counts:', counts);
            
            res.json({
                success: true,
                message: 'Counts retrieved successfully',
                data: counts
            });
        } catch (error) {
            console.error('❌ Error in getClientCounts:', error);
            res.status(500).json({
                success: false,
                message: 'Error retrieving counts',
                error: error.message
            });
        }
    }

    // Update client
    async updateClient(req, res) {
        upload(req, res, async (err) => {
            if (err) {
                console.error('Multer error:', err);
                return res.status(400).json({
                    success: false,
                    message: 'File upload error',
                    error: err.message
                });
            }

            try {
                const clientId = parseInt(req.params.id);
                console.log(`📝 updateClient called for ID: ${clientId}`);
                console.log('📦 Update data:', req.body);
                
                // Prepare update data
                const clientData = {
                    client_name: req.body.client_name || '',
                    client_address: req.body.client_address || '',
                    client_city: req.body.client_city || '',
                    client_state: req.body.client_state || '',
                    client_pincode: req.body.client_pincode || '',
                    contact_number: req.body.contact_number || '',
                    email_id: req.body.email_id || '',
                    nature_business: req.body.nature_business || '',
                    expected_business: req.body.expected_business || '',
                    credit_limit: req.body.credit_limit || 0,
                    contact_person_name: req.body.contact_person_name || '',
                    gst_state_code: req.body.gst_state_code || '',
                    gst_state: req.body.gst_state || '',
                    gst_number: req.body.gst_number || '',
                    cgst_perc: req.body.cgst_perc || 0,
                    sgst_perc: req.body.sgst_perc || 0,
                    igst_perc: req.body.igst_perc || 0,
                    pro_cgst_perc: req.body.pro_cgst_perc || 0,
                    pro_sgst_perc: req.body.pro_sgst_perc || 0,
                    pro_igst_perc: req.body.pro_igst_perc || 0,
                    company_name: req.body.company_name || '',
                    support_phone: req.body.support_phone || '',
                    vendor_code: req.body.vendor_code || '',
                    po_no: req.body.po_no || '',
                    invoice_suffix: req.body.invoice_suffix || '',
                    print_type: req.body.print_type || '',
                    generate_invoice: req.body.generate_invoice === '1' ? 1 : 0,
                    attach_invoice: req.body.attach_invoice === '1' ? 1 : 0,
                    walkin_customer: req.body.walkin_customer === '1' ? 1 : 0,
                    approved: req.body.approved === '1' ? 1 : 0,
                    status: req.body.status || '',
                    country: req.body.country || 'India',
                    client_type: req.body.client_type || 'regular',
                    modified_by: parseInt(req.body.modified_by) || 1
                };
                
                // Add file info if uploaded
                if (req.file) {
                    clientData.client_logo = req.file.filename;
                }
                
                const updatedClient = await clientModel.updateClient(clientId, clientData);
                
                res.json({
                    success: true,
                    message: 'Client updated successfully',
                    data: updatedClient
                });
            } catch (error) {
                console.error('❌ Error in updateClient:', error);
                res.status(500).json({
                    success: false,
                    message: 'Error updating client',
                    error: error.message
                });
            }
        });
    }

    // Delete client
    async deleteClient(req, res) {
        try {
            const clientId = parseInt(req.params.id);
            
            console.log(`📝 deleteClient called for ID: ${clientId}`);
            
            await clientModel.deleteClient(clientId, 1);
            
            res.json({
                success: true,
                message: 'Client deleted successfully'
            });
        } catch (error) {
            console.error('❌ Error in deleteClient:', error);
            res.status(500).json({
                success: false,
                message: 'Error deleting client',
                error: error.message
            });
        }
    }

    // Approve client
    async approveClient(req, res) {
        try {
            const clientId = parseInt(req.params.id);
            
            console.log(`📝 approveClient called for ID: ${clientId}`);
            
            await clientModel.approveClient(clientId, 1);
            
            res.json({
                success: true,
                message: 'Client approved successfully'
            });
        } catch (error) {
            console.error('❌ Error in approveClient:', error);
            res.status(500).json({
                success: false,
                message: 'Error approving client',
                error: error.message
            });
        }
    }

    // Reject client
    async rejectClient(req, res) {
        try {
            const clientId = parseInt(req.params.id);
            
            console.log(`📝 rejectClient called for ID: ${clientId}`);
            
            await clientModel.rejectClient(clientId, 1);
            
            res.json({
                success: true,
                message: 'Client rejected successfully'
            });
        } catch (error) {
            console.error('❌ Error in rejectClient:', error);
            res.status(500).json({
                success: false,
                message: 'Error rejecting client',
                error: error.message
            });
        }
    }

    // Get client by ID
    async getClientById(req, res) {
        try {
            const clientId = parseInt(req.params.id);
            
            console.log(`📝 getClientById called for ID: ${clientId}`);
            
            const client = await clientModel.getClientById(clientId);
            
            if (!client) {
                return res.status(404).json({
                    success: false,
                    message: 'Client not found'
                });
            }
            
            res.json({
                success: true,
                message: 'Client retrieved successfully',
                data: client
            });
        } catch (error) {
            console.error('❌ Error in getClientById:', error);
            res.status(500).json({
                success: false,
                message: 'Error retrieving client',
                error: error.message
            });
        }
    }

    // Search clients
    async searchClients(req, res) {
        try {
            const searchTerm = req.query.q;
            
            console.log(`📝 searchClients called with term: ${searchTerm}`);
            
            const result = await clientModel.getAllClients(1, 10, { search: searchTerm }, '');
            
            res.json({
                success: true,
                message: 'Search completed successfully',
                data: result.clients
            });
        } catch (error) {
            console.error('❌ Error in searchClients:', error);
            res.status(500).json({
                success: false,
                message: 'Error searching clients',
                error: error.message
            });
        }
    }
}

module.exports = new ClientController();