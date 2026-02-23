require('dotenv').config();
const express = require('express');
const app = express();
const session = require('express-session');
const cors = require('cors');

app.use(cors()); // That's it! Allows all origins
app.use(express.json());
app.use(express.static('dist'));

const storeHash = 'jjeyxhn1al';
const accessToken = 'gu3p5cv1vqw1kepn7zmokn1u51dnif7'; // Replace with your token

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false
}))


// Login page
app.get('/login', (req, res) => {
    res.send(`
        <form method="POST" action="/login">
            <input name="username" placeholder="Username" required>
            <input name="password" type="password" placeholder="Password" required>
            <button type="submit">Login</button>
        </form>
    `);
});

// Login handler
app.post('/login', express.urlencoded({ extended: true }), (req, res) => {
    const { username, password } = req.body;
    
    if (username === process.env.ADMIN_USERNAME && password === process.env.ADMIN_PASSWORD) {
        req.session.authenticated = true;
        res.redirect('/load');
    } else {
        res.send('Invalid credentials <a href="/login">Try again</a>');
    }
});


// Auth middleware
function requireAuth(req, res, next) {
    if (req.session.authenticated) {
        next();
    } else {
        res.redirect('/login');
    }
}

app.get('/auth', (req, res) => {
    console.log('✅ App installed!', req.query);
    res.send('<h1>App Installed!</h1>');
});

app.get('/load', requireAuth, (req, res) => {
    res.sendFile(__dirname + '/dist/index.html');
});

app.post('/update-products', async (req, res) => {
    const { oldName, newName } = req.body;
    const url = `https://api.bigcommerce.com/stores/${storeHash}/v3/catalog/products?keyword=${encodeURIComponent(oldName)}`;
    try {
        const searchRes = await fetch(
            url,
            {
                headers: {
                    'X-Auth-Token': accessToken,
                    'Content-Type': 'application/json'
                }
            }
        );
        
        const { data: products } = await searchRes.json();
        if (products.length === 0) {
            return res.json({ message: 'No products found with that name', products: products });
        }
        
        for (const product of products) {
            await fetch(
                `https://api.bigcommerce.com/stores/${storeHash}/v3/catalog/products/${product.id}`,
                {
                    method: 'PUT',
                    headers: {
                        'X-Auth-Token': accessToken,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ name: newName })
                }
            );
        }
        
        res.json({ message: `Updated ${products.length} product(s)!` });
    } catch (error) {
        res.json({ message: `Error: ${error.message}` });
    }
});

app.get('/uninstall', (req, res) => {
    console.log('❌ App uninstalled');
    res.send('Uninstalled');
});

app.get('/custom-menu', requireAuth, (req, res) => {
    res.sendFile(__dirname + '/dist/index.html');
});

app.get('/api/categories', async (req, res) => {
    try {
        const response = await fetch(
            `https://api.bigcommerce.com/stores/${storeHash}/v3/catalog/categories`,
            {
                headers: {
                    'X-Auth-Token': accessToken,
                    'Content-Type': 'application/json'
                }
            }
        );
        const data = await response.json();
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET metafields for a category
app.get('/api/categories/:categoryId/metafields', async (req, res) => {
    const { categoryId } = req.params;
    
    try {
        const response = await fetch(
            `https://api.bigcommerce.com/stores/${storeHash}/v3/catalog/categories/${categoryId}/metafields?namespace=custom_nav`,
            {
                headers: {
                    'X-Auth-Token': accessToken,
                    'Content-Type': 'application/json'
                }
            }
        );
        
        const data = await response.json();
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST/UPDATE metafields for a category
app.post('/api/categories/:categoryId/metafields', async (req, res) => {
    const { categoryId } = req.params;
    const config = req.body;
    
    try {
        // First, check if metafield already exists
        const existingRes = await fetch(
            `https://api.bigcommerce.com/stores/${storeHash}/v3/catalog/categories/${categoryId}/metafields?namespace=custom_nav`,
            {
                headers: {
                    'X-Auth-Token': accessToken,
                    'Content-Type': 'application/json'
                }
            }
        );
        
        const existing = await existingRes.json();
        
        if (existing.data && existing.data.length > 0) {
            // Update existing metafield
            const metafieldId = existing.data[0].id;
            const updateRes = await fetch(
                `https://api.bigcommerce.com/stores/${storeHash}/v3/catalog/categories/${categoryId}/metafields/${metafieldId}`,
                {
                    method: 'PUT',
                    headers: {
                        'X-Auth-Token': accessToken,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        key: 'nav_config',
                        value: JSON.stringify(config),
                        namespace: 'custom_nav',
                        permission_set: 'read'
                    })
                }
            );
            
            const result = await updateRes.json();
            res.json({ message: 'Navigation config updated!', data: result });
        } else {
            // Create new metafield
            const createRes = await fetch(
                `https://api.bigcommerce.com/stores/${storeHash}/v3/catalog/categories/${categoryId}/metafields`,
                {
                    method: 'POST',
                    headers: {
                        'X-Auth-Token': accessToken,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        key: 'nav_config',
                        value: JSON.stringify(config),
                        namespace: 'custom_nav',
                        permission_set: 'read'
                    })
                }
            );
            
            const result = await createRes.json();
            res.json({ message: 'Navigation config created!', data: result });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/all-category-metafields', async (req, res) => {
    try {
        const response = await fetch(
            `https://api.bigcommerce.com/stores/${storeHash}/v3/catalog/categories/metafields?namespace=custom_nav&key=nav_config`,
            {
                headers: {
                    'X-Auth-Token': accessToken,
                    'Content-Type': 'application/json'
                }
            }
        );
        const data = await response.json();
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(3000, () => console.log('🚀 App running on http://localhost:3000'));