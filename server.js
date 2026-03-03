const express = require('express');
const mysql = require('mysql2/promise');
const nodemailer = require('nodemailer');
const crypto = require('crypto');
const cors = require('cors');
const path = require('path');
const basicAuth = require('express-basic-auth');

const app = express();
const PORT = process.env.PORT || 3000;

// ================= MIDDLEWARE CORS =================
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept']
}));

// Middleware pour parser le JSON
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// AJOUTEZ CES LIGNES POUR LES IMAGES
app.use('/images', express.static(path.join(__dirname, '../public/images')));

// ================= SERVIR LES FICHIERS STATIQUES =================
app.use(express.static(path.join(__dirname, '../public')));

// ================= CONFIGURATION DE LA BASE DE DONNÉES =================
const db = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'marbella_transfers',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Test de connexion
async function testConnection() {
    try {
        const connection = await db.getConnection();
        console.log('✅ Connected to database');
        connection.release();
        
        // Vérifier/Créer la table des avis
        await createReviewsTable();
    } catch (err) {
        console.error('❌ Database connection failed:', err);
    }
}

// ================= CRÉER LA TABLE DES AVIS SI ELLE N'EXISTE PAS =================
async function createReviewsTable() {
    try {
        await db.execute(`
            CREATE TABLE IF NOT EXISTS customer_reviews (
                id INT PRIMARY KEY AUTO_INCREMENT,
                rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
                name VARCHAR(100) NOT NULL,
                email VARCHAR(100) NOT NULL,
                trip_date DATE,
                review TEXT NOT NULL,
                photo_name VARCHAR(255),
                status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
                language VARCHAR(10) DEFAULT 'en',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);
        console.log('✅ Customer reviews table ready');
    } catch (error) {
        console.error('❌ Error creating reviews table:', error);
    }
}

// ================= CONFIGURATION DU TRANSPORTEUR EMAIL =================
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'zinebmk207@gmail.com',
        pass: 'wmdwfzqkwqrxyqrg'
    }
});

// Vérifier la connexion email
transporter.verify(function(error, success) {
    if (error) {
        console.log('⚠️ Email connection error:', error);
    } else {
        console.log('✅ Email server ready');
    }
});

// ================= CONFIGURATION DE L'ENTREPRISE =================
const COMPANY = {
    name: 'MLGtransfers.com',
    phone: '+34 635 594 781',
    support: 'info@mlgtransfers.com',
    website: 'https://mlgtransfers.com'
};

const BASE_URL = 'http://localhost:3000';

// Fonction pour formater la date
function formatDateForDisplay(dateString) {
    if (!dateString) return 'Date not specified';
    
    try {
        if (dateString.includes('-')) {
            const [year, month, day] = dateString.split('-');
            const date = new Date(year, month - 1, day);
            return date.toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        }
        return dateString;
    } catch (error) {
        return dateString;
    }
}

// ================= ROUTE DE TEST =================
app.get('/api/test', (req, res) => {
    res.json({ 
        success: true, 
        message: 'Server is running!',
        timestamp: new Date().toISOString()
    });
});

// ================= ROUTE DE CRÉATION DE RÉSERVATION (VERSION COMPLÈTE) =================
app.post('/api/book', async (req, res) => {
    console.log('📝 New booking received at MLGtransfers.com:', req.body);
    
    const booking = req.body;
    
    if (!booking.date) {
        return res.status(400).json({ 
            success: false, 
            message: 'Date is required' 
        });
    }
    
    const confirmationToken = crypto.randomBytes(32).toString('hex');
    const confirmUrl = `${BASE_URL}/api/confirm-booking/${confirmationToken}`;
    
    try {
        const [result] = await db.execute(
            `INSERT INTO reservations (
                status, confirmation_token, name, email, phone, origin, destination, 
                date, time, passengers, price, departure_address, address, flight_number, 
                child_seat, special_needs, created_at
            ) VALUES ('pending', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
            [
                confirmationToken,
                booking.name || '',
                booking.email || '',
                booking.phone || '',
                booking.from || '',
                booking.to || '',
                booking.date || '',
                booking.time || '',
                parseInt(booking.passengers) || 1,
                parseFloat(booking.price) || 50,
                booking.departureAddress || '',
                booking.address || '',
                booking.flight || '',
                booking.childSeat || 'No',
                booking.message || ''
            ]
        );
        
        const bookingId = result.insertId;
        console.log(`✅ Booking #${bookingId} saved successfully`);
        
        const displayDate = formatDateForDisplay(booking.date);
        
        // ================= EMAIL AU CHAUFFEUR (AVEC BOUTON CONFIRMER) =================
        const driverEmailHTML = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
                    .header { background: linear-gradient(135deg, #1a73e8 0%, #0d47a1 100%); color: white; padding: 25px; text-align: center; }
                    .header h1 { margin: 5px 0; font-size: 24px; }
                    .header p { margin: 5px 0; opacity: 0.9; font-size: 14px; }
                    .content { padding: 30px; }
                    .alert-box { background: #fef7e0; border-left: 4px solid #fbbc04; padding: 15px; border-radius: 4px; margin-bottom: 25px; }
                    .alert-box strong { color: #fbbc04; font-size: 16px; }
                    .booking-card { background: #f8f9fa; padding: 25px; border-radius: 8px; margin: 20px 0; border: 1px solid #e0e0e0; }
                    .booking-card h3 { margin-top: 0; color: #1a73e8; font-size: 18px; border-bottom: 1px solid #e0e0e0; padding-bottom: 12px; margin-bottom: 15px; }
                    .detail-item { margin: 12px 0; display: flex; align-items: flex-start; }
                    .detail-icon { font-size: 18px; margin-right: 10px; min-width: 25px; }
                    .detail-content { flex: 1; }
                    .detail-label { font-weight: 600; color: #555; font-size: 14px; display: inline; }
                    .detail-value { color: #333; font-size: 14px; display: inline; margin-left: 5px; }
                    .detail-value strong { color: #1a73e8; }
                    .action-button { text-align: center; margin: 25px 0; }
                    .confirm-btn { display: inline-block; background: #34a853; color: white; padding: 12px 30px; text-decoration: none; border-radius: 4px; font-weight: 600; font-size: 16px; border: none; cursor: pointer; transition: background 0.2s; }
                    .confirm-btn:hover { background: #2d8744; }
                    .contact-info { background: #e8f4fd; padding: 15px; border-radius: 6px; margin: 15px 0; }
                    .contact-info h4 { margin: 0 0 10px 0; color: #1a73e8; }
                    .contact-info p { margin: 5px 0; font-size: 14px; }
                    .footer { background: #f5f5f5; padding: 20px; text-align: center; font-size: 13px; color: #666; border-top: 1px solid #ddd; }
                    .footer a { color: #1a73e8; text-decoration: none; }
                    .logo { font-size: 18px; font-weight: bold; color: white; }
                    .note { background: #fff3cd; padding: 15px; border-radius: 6px; margin: 15px 0; font-size: 14px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <div class="logo">MLGtransfers.com</div>
                        <h1>🚖 New Transfer Booking</h1>
                        <p>Action Required - Confirm Availability</p>
                    </div>
                    
                    <div class="content">
                        <div class="alert-box">
                            <strong>🔔 New Booking #${bookingId}</strong>
                            <p style="margin: 8px 0 0; color: #555;">A new transfer request has been received. Please review all details below.</p>
                        </div>
                        
                        <div class="booking-card">
                            <h3>📋 Booking Details #${bookingId}</h3>
                            
                            <div class="detail-item">
                                <span class="detail-icon">👤</span>
                                <div class="detail-content">
                                    <span class="detail-label">Customer:</span>
                                    <span class="detail-value"><strong>${booking.name}</strong></span>
                                </div>
                            </div>
                            
                            <div class="detail-item">
                                <span class="detail-icon">📧</span>
                                <div class="detail-content">
                                    <span class="detail-label">Email:</span>
                                    <span class="detail-value"><a href="mailto:${booking.email}" style="color: #1a73e8;">${booking.email}</a></span>
                                </div>
                            </div>
                            
                            <div class="detail-item">
                                <span class="detail-icon">📞</span>
                                <div class="detail-content">
                                    <span class="detail-label">Phone:</span>
                                    <span class="detail-value"><strong>${booking.phone}</strong></span>
                                </div>
                            </div>
                            
                            <div class="detail-item">
                                <span class="detail-icon">📍</span>
                                <div class="detail-content">
                                    <span class="detail-label">From:</span>
                                    <span class="detail-value"><strong>${booking.from || booking.origin || ''}</strong></span>
                                </div>
                            </div>
                            
                            <div class="detail-item">
                                <span class="detail-icon">🎯</span>
                                <div class="detail-content">
                                    <span class="detail-label">To:</span>
                                    <span class="detail-value"><strong>${booking.to || booking.destination || ''}</strong></span>
                                </div>
                            </div>
                            
                            <div class="detail-item">
                                <span class="detail-icon">🚗</span>
                                <div class="detail-content">
                                    <span class="detail-label">Pick-up address:</span>
                                    <span class="detail-value"><strong>${booking.departureAddress || 'Not specified'}</strong></span>
                                </div>
                            </div>
                            
                            <div class="detail-item">
                                <span class="detail-icon">🏠</span>
                                <div class="detail-content">
                                    <span class="detail-label">Drop-off address:</span>
                                    <span class="detail-value"><strong>${booking.address || 'Not specified'}</strong></span>
                                </div>
                            </div>
                            
                            <div class="detail-item">
                                <span class="detail-icon">✈️</span>
                                <div class="detail-content">
                                    <span class="detail-label">Flight number:</span>
                                    <span class="detail-value"><strong>${booking.flight || 'Not specified'}</strong></span>
                                </div>
                            </div>
                            
                            <div class="detail-item">
                                <span class="detail-icon">📝</span>
                                <div class="detail-content">
                                    <span class="detail-label">Special requests:</span>
                                    <span class="detail-value"><strong>${booking.message || 'None'}</strong></span>
                                </div>
                            </div>
                            
                            <div class="detail-item">
                                <span class="detail-icon">👥</span>
                                <div class="detail-content">
                                    <span class="detail-label">Passengers:</span>
                                    <span class="detail-value"><strong>${booking.passengers}</strong></span>
                                </div>
                            </div>
                            
                            <div class="detail-item">
                                <span class="detail-icon">📅</span>
                                <div class="detail-content">
                                    <span class="detail-label">Date & time:</span>
                                    <span class="detail-value"><strong>${displayDate} at ${booking.time}</strong></span>
                                </div>
                            </div>
                            
                            <div class="detail-item">
                                <span class="detail-icon">💰</span>
                                <div class="detail-content">
                                    <span class="detail-label">Price:</span>
                                    <span class="detail-value"><strong>${booking.price}€</strong> (fixed price, VAT included)</span>
                                </div>
                            </div>
                            
                            ${booking.childSeat && booking.childSeat !== 'No' ? `
                            <div class="detail-item">
                                <span class="detail-icon">👶</span>
                                <div class="detail-content">
                                    <span class="detail-label">Child seat:</span>
                                    <span class="detail-value"><strong>${booking.childSeat}</strong></span>
                                </div>
                            </div>
                            ` : ''}
                        </div>
                        
                        <div class="action-button">
                            <a href="${confirmUrl}" class="confirm-btn">✅ CONFIRM BOOKING</a>
                        </div>
                        
                        <div class="contact-info">
                            <h4>📞 Customer Contact</h4>
                            <p><strong>Phone:</strong> <a href="tel:${booking.phone}" style="color: #1a73e8;">${booking.phone}</a></p>
                            <p><strong>Email:</strong> <a href="mailto:${booking.email}" style="color: #1a73e8;">${booking.email}</a></p>
                        </div>
                
                        
                        <p style="margin-top: 15px; color: #1a73e8; font-size: 13px; text-align: center;">
                            Booking source: MLGtransfers.com
                        </p>
                    </div>
                    
                    <div class="footer">
                        <p><strong>MLGtransfers.com</strong><br>
                        Premium Transfer Service<br>
                        📞 ${COMPANY.phone} | ✉️ <a href="mailto:${COMPANY.support}">${COMPANY.support}</a> | 🌐 <a href="${COMPANY.website}">${COMPANY.website}</a></p>
                        <p style="font-size: 11px; margin-top: 8px;">This is an automated message from the MLGtransfers.com booking system. Please do not reply to this email.</p>
                    </div>
                </div>
            </body>
            </html>
        `;
        
        await transporter.sendMail({
            from: `"MLGtransfers.com Booking" <zinebmk207@gmail.com>`,
            to: 'zinebmk207@gmail.com',
            replyTo: booking.email,
            subject: `🚖 New Booking #${bookingId} - MLGtransfers.com`,
            html: driverEmailHTML
        });
        
        console.log(`✅ Driver notification email sent for booking #${bookingId}`);
        
        res.json({ 
            success: true, 
            message: 'Booking received successfully! We will contact you shortly.',
            bookingId 
        });
        
    } catch (error) {
        console.error('❌ Error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'An error occurred while processing your booking',
            error: error.message 
        });
    }
});

// ================= ROUTE DE CONFIRMATION (AVEC PAGE DE SUCCÈS) =================
app.get('/api/confirm-booking/:token', async (req, res) => {
    const { token } = req.params;
    
    try {
        const [rows] = await db.execute(
            'SELECT * FROM reservations WHERE confirmation_token = ?',
            [token]
        );
        
        if (rows.length === 0) {
            return res.status(404).send(`
                <html>
                    <head>
                        <style>
                            body { font-family: Arial, sans-serif; text-align: center; padding: 50px; background: #f5f5f5; }
                            .container { max-width: 500px; margin: 0 auto; background: white; padding: 40px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
                            h1 { color: #ea4335; }
                        </style>
                    </head>
                    <body>
                        <div class="container">
                            <h1>❌ Booking Not Found</h1>
                            <p>The confirmation link is invalid or has expired.</p>
                            <p>Please contact our support team: <a href="mailto:${COMPANY.support}">${COMPANY.support}</a></p>
                        </div>
                    </body>
                </html>
            `);
        }
        
        const booking = rows[0];
        
        if (booking.status === 'confirmed') {
            return res.send(`
                <html>
                    <head>
                        <style>
                            body { font-family: Arial, sans-serif; text-align: center; padding: 50px; background: #f5f5f5; }
                            .container { max-width: 500px; margin: 0 auto; background: white; padding: 40px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
                            h1 { color: #fbbc04; }
                        </style>
                    </head>
                    <body>
                        <div class="container">
                            <h1>⚠️ Already Confirmed</h1>
                            <p>Booking #${booking.id} has already been confirmed.</p>
                            <p>If you have any questions, please contact us.</p>
                        </div>
                    </body>
                </html>
            `);
        }
        
        await db.execute(
            'UPDATE reservations SET status = "confirmed", confirmed_at = NOW() WHERE id = ?',
            [booking.id]
        );
        
        console.log(`✅ Booking #${booking.id} confirmed`);
        
        const displayDate = formatDateForDisplay(booking.date);
        
        // ================= EMAIL DE CONFIRMATION AU CLIENT =================
        const customerEmailHTML = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
                    .header { background: linear-gradient(135deg, #34a853 0%, #2d8744 100%); color: white; padding: 25px; text-align: center; }
                    .header h1 { margin: 5px 0; font-size: 24px; }
                    .content { padding: 30px; }
                    .booking-card { background: #f8f9fa; padding: 25px; border-radius: 8px; margin: 20px 0; border: 1px solid #e0e0e0; }
                    .booking-card h2 { margin-top: 0; color: #34a853; font-size: 20px; border-bottom: 1px solid #e0e0e0; padding-bottom: 12px; margin-bottom: 15px; }
                    .detail-item { margin: 12px 0; display: flex; align-items: flex-start; }
                    .detail-icon { font-size: 18px; margin-right: 10px; min-width: 25px; }
                    .detail-content { flex: 1; }
                    .detail-label { font-weight: 600; color: #555; font-size: 14px; display: inline; }
                    .detail-value { color: #333; font-size: 14px; display: inline; margin-left: 5px; }
                    .detail-value strong { color: #34a853; }
                    .driver-info { background: #e8f4fd; padding: 20px; border-radius: 8px; margin: 20px 0; }
                    .driver-info h3 { margin-top: 0; color: #1a73e8; }
                    .footer { background: #f5f5f5; padding: 20px; text-align: center; font-size: 13px; color: #666; border-top: 1px solid #ddd; }
                    .footer a { color: #34a853; text-decoration: none; }
                    .logo { font-size: 18px; font-weight: bold; color: white; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <div class="logo">MLGtransfers.com</div>
                        <h1>✅ Booking Confirmed!</h1>
                        <p>Your premium transfer with MLGtransfers.com</p>
                    </div>
                    
                    <div class="content">
                        <p>Dear <strong>${booking.name}</strong>,</p>
                        
                        <p>We are pleased to inform you that your transfer has been <strong style="color: #34a853;">confirmed</strong>. Our professional driver will be ready to provide you with a premium transportation experience.</p>
                        
                        <div class="booking-card">
                            <h2>📋 Booking Details #${booking.id}</h2>
                            
                            <div class="detail-item">
                                <span class="detail-icon">📍</span>
                                <div class="detail-content">
                                    <span class="detail-label">From:</span>
                                    <span class="detail-value"><strong>${booking.origin}</strong></span>
                                </div>
                            </div>
                            
                            <div class="detail-item">
                                <span class="detail-icon">🎯</span>
                                <div class="detail-content">
                                    <span class="detail-label">To:</span>
                                    <span class="detail-value"><strong>${booking.destination}</strong></span>
                                </div>
                            </div>
                            
                            <div class="detail-item">
                                <span class="detail-icon">🚗</span>
                                <div class="detail-content">
                                    <span class="detail-label">Pick-up address:</span>
                                    <span class="detail-value"><strong>${booking.departure_address || booking.origin}</strong></span>
                                </div>
                            </div>
                            
                            <div class="detail-item">
                                <span class="detail-icon">🏠</span>
                                <div class="detail-content">
                                    <span class="detail-label">Drop-off address:</span>
                                    <span class="detail-value"><strong>${booking.address || booking.destination}</strong></span>
                                </div>
                            </div>
                            
                            ${booking.flight_number ? `
                            <div class="detail-item">
                                <span class="detail-icon">✈️</span>
                                <div class="detail-content">
                                    <span class="detail-label">Flight number:</span>
                                    <span class="detail-value"><strong>${booking.flight_number}</strong></span>
                                </div>
                            </div>
                            ` : ''}
                            
                            <div class="detail-item">
                                <span class="detail-icon">📅</span>
                                <div class="detail-content">
                                    <span class="detail-label">Date & time:</span>
                                    <span class="detail-value"><strong>${displayDate} at ${booking.time}</strong></span>
                                </div>
                            </div>
                            
                            <div class="detail-item">
                                <span class="detail-icon">👥</span>
                                <div class="detail-content">
                                    <span class="detail-label">Passengers:</span>
                                    <span class="detail-value"><strong>${booking.passengers}</strong></span>
                                </div>
                            </div>
                            
                            <div class="detail-item">
                                <span class="detail-icon">💰</span>
                                <div class="detail-content">
                                    <span class="detail-label">Price:</span>
                                    <span class="detail-value"><strong>${booking.price}€</strong> (VAT included, fixed price)</span>
                                </div>
                            </div>
                            
                            ${booking.child_seat && booking.child_seat !== 'No' ? `
                            <div class="detail-item">
                                <span class="detail-icon">👶</span>
                                <div class="detail-content">
                                    <span class="detail-label">Child seat:</span>
                                    <span class="detail-value"><strong>${booking.child_seat}</strong></span>
                                </div>
                            </div>
                            ` : ''}
                            
                            ${booking.special_needs ? `
                            <div class="detail-item">
                                <span class="detail-icon">📝</span>
                                <div class="detail-content">
                                    <span class="detail-label">Special requests:</span>
                                    <span class="detail-value"><strong>${booking.special_needs}</strong></span>
                                </div>
                            </div>
                            ` : ''}
                        </div>
                        
                        <div class="driver-info">
                            <h3>👨‍✈️ Driver Information</h3>
                            <p>Your professional driver will:</p>
                            <ul>
                                <li>Contact you 30 minutes before the scheduled pickup</li>
                                <li>Wait with a name sign at the meeting point</li>
                                <li>Provide a luxury vehicle with complimentary amenities</li>
                                <li>Assist with your luggage</li>
                            </ul>
                            <p><strong>📞 24/7 Emergency contact:</strong> ${COMPANY.phone}</p>
                        </div>
                        
                        <p style="margin-top: 30px;">
                            Thank you for choosing <strong>MLGtransfers.com</strong>. We look forward to serving you!<br>
                            <span style="color: #34a853;">Your premium transfer experience starts here.</span>
                        </p>
                    </div>
                    
                    <div class="footer">
                        <p><strong>MLGtransfers.com</strong><br>
                        Premium Transfer Service<br>
                        📞 ${COMPANY.phone} | ✉️ <a href="mailto:${COMPANY.support}">${COMPANY.support}</a> | 🌐 <a href="${COMPANY.website}">${COMPANY.website}</a></p>
                        <p style="font-size: 11px; margin-top: 8px;">This is an automated message. For assistance, please contact ${COMPANY.support}</p>
                    </div>
                </div>
            </body>
            </html>
        `;
        
        await transporter.sendMail({
            from: `"MLGtransfers.com" <zinebmk207@gmail.com>`,
            to: booking.email,
            subject: `✅ Booking Confirmed - MLGtransfers.com #${booking.id}`,
            html: customerEmailHTML
        });
        
        console.log(`✅ Confirmation email sent to ${booking.email}`);
        
        res.send(`
            <html>
                <head>
                    <style>
                        body { font-family: Arial, sans-serif; text-align: center; padding: 50px; background: #f5f5f5; }
                        .container { max-width: 600px; margin: 0 auto; background: white; padding: 40px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
                        h1 { color: #34a853; font-size: 36px; }
                        .success { font-size: 64px; margin-bottom: 20px; }
                        .details { background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: left; }
                        .detail-item { margin: 10px 0; }
                        .label { font-weight: bold; color: #666; }
                        .contact { margin-top: 30px; color: #666; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="success">✅</div>
                        <h1>Booking Confirmed!</h1>
                        <p>Booking <strong>#${booking.id}</strong> has been successfully confirmed.</p>
                        
                        <div class="details">
                            <div class="detail-item"><span class="label">From:</span> ${booking.origin}</div>
                            <div class="detail-item"><span class="label">To:</span> ${booking.destination}</div>
                            <div class="detail-item"><span class="label">Date:</span> ${displayDate} at ${booking.time}</div>
                            <div class="detail-item"><span class="label">Passengers:</span> ${booking.passengers}</div>
                        </div>
                        
                        <p>A confirmation email has been sent to <strong>${booking.email}</strong>.</p>
                        
                        <div class="contact">
                            <p><strong>📞 24/7 Support:</strong> ${COMPANY.phone}</p>
                            <p><strong>✉️ Email:</strong> ${COMPANY.support}</p>
                        </div>
                    </div>
                </body>
            </html>
        `);
        
    } catch (error) {
        console.error('❌ Error confirming booking:', error);
        res.status(500).send('Error confirming booking');
    }
});

// ================= ROUTE POUR LES AVIS CLIENTS =================
app.post('/api/reviews', async (req, res) => {
    console.log('📝 New review received:', req.body);
    
    const review = req.body;
    
    if (!review.rating || !review.name || !review.email || !review.review) {
        return res.status(400).json({
            success: false,
            message: 'Missing required fields'
        });
    }
    
    try {
        const [result] = await db.execute(
            `INSERT INTO customer_reviews (
                rating, name, email, trip_date, review, 
                photo_name, status, language
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                parseInt(review.rating),
                review.name,
                review.email,
                review.tripDate || null,
                review.review,
                review.photoName || null,
                'pending',
                review.language || 'en'
            ]
        );
        
        const reviewId = result.insertId;
        console.log(`✅ Review saved to database #${reviewId}`);
        
        // Envoyer une notification par email
        try {
            await transporter.sendMail({
                from: `"MLGtransfers.com Reviews" <zinebmk207@gmail.com>`,
                to: 'zinebmk207@gmail.com',
                subject: `📝 New Review #${reviewId}`,
                html: `
                    <h2>New Customer Review</h2>
                    <p><strong>Name:</strong> ${review.name}</p>
                    <p><strong>Rating:</strong> ${review.rating} stars</p>
                    <p><strong>Review:</strong> "${review.review}"</p>
                `
            });
        } catch (emailError) {
            console.log('⚠️ Email notification failed:', emailError.message);
        }
        
        res.json({
            success: true,
            message: 'Review submitted successfully!',
            reviewId: reviewId,
            status: 'pending'
        });
        
    } catch (error) {
        console.error('❌ Error saving review:', error);
        res.status(500).json({
            success: false,
            message: 'Error submitting review',
            error: error.message
        });
    }
});

// ================= ROUTE PUBLIQUE POUR LES AVIS =================
app.get('/api/reviews', async (req, res) => {
    try {
        const [reviews] = await db.execute(
            `SELECT id, rating, name, review, trip_date, created_at 
             FROM customer_reviews 
             WHERE status = 'approved' 
             ORDER BY created_at DESC 
             LIMIT 20`
        );
        
        res.json({
            success: true,
            reviews: reviews
        });
        
    } catch (error) {
        console.error('❌ Error fetching reviews:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching reviews',
            error: error.message
        });
    }
});

// ================= SUPPRIMEZ CES ROUTES (lignes supprimées) =================
// app.get('/admin/reviews', (req, res) => { ... });
// app.get('/admin/reservations', (req, res) => { ... });

// ================= ROUTE POUR VÉRIFIER LA BASE DE DONNÉES =================
app.get('/api/check-db', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT COUNT(*) as count FROM reservations');
        res.json({ 
            success: true, 
            count: rows[0].count,
            message: 'Database is connected' 
        });
    } catch (error) {
        res.json({ 
            success: false, 
            message: 'Database error: ' + error.message 
        });
    }
});

// ================= GESTION DES ERREURS 404 =================
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

// ================= DÉMARRAGE DU SERVEUR =================
app.listen(PORT, async () => {
    console.log(`
    🚀 ===============================================
    🚀 MLGtransfers.com SERVER - SIMPLIFIED EDITION
    🚀 ===============================================
    🚀 Status:        ONLINE
    🚀 Port:          ${PORT}
    🚀 Website:       http://localhost:${PORT}
    🚀 API Test:      http://localhost:${PORT}/api/test
    🚀 Check DB:      http://localhost:${PORT}/api/check-db
    🚀 ===============================================
    `);
    
    await testConnection();
});