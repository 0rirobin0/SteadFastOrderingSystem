const axios = require('axios');

// Show order form
exports.showOrderForm = (req, res) => {
    res.render('orderForm', { 
        success: null, 
        error: null,
        orderData: null
    });
};

// Create order via Steadfast API
exports.createOrder = async (req, res) => {
    try {
        const {
            invoice,
            recipient_name,
            recipient_phone,
            alternative_phone,
            recipient_email,
            recipient_address,
            cod_amount,
            note,
            item_description,
            total_lot,
            delivery_type
        } = req.body;

        // Prepare order data
        const orderData = {
            invoice,
            recipient_name,
            recipient_phone,
            recipient_address,
            cod_amount: parseFloat(cod_amount)
        };

        // Add optional fields if provided
        if (alternative_phone) orderData.alternative_phone = alternative_phone;
        if (recipient_email) orderData.recipient_email = recipient_email;
        if (note) orderData.note = note;
        if (item_description) orderData.item_description = item_description;
        if (total_lot) orderData.total_lot = parseInt(total_lot);
        if (delivery_type !== undefined && delivery_type !== '') {
            orderData.delivery_type = parseInt(delivery_type);
        }

        // Log the data being sent for debugging
        // console.log('Sending order data:', JSON.stringify(orderData, null, 2));

        // Make API request to Steadfast
        const response = await axios.post(
            'https://portal.packzy.com/api/v1/create_order',
            orderData,
            {
                headers: {
                    'Api-Key': process.env.STEADFAST_API_KEY,
                    'Secret-Key': process.env.STEADFAST_SECRET_KEY,
                    'Content-Type': 'application/json'
                }
            }
        );

        // Render success response with dedicated response view
        res.render('orderResponse', {
            status: response.data.status,
            message: response.data.message,
            consignment: response.data.consignment
        });

    } catch (error) {
        console.error('Error creating order:', error.response?.data || error.message);
        
        res.render('orderForm', {
            success: null,
            error: error.response?.data?.message || 'Failed to create order. Please try again.',
            orderData: null
        });
    }
};
