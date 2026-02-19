import React, { useState } from 'react';
import { GlobalStyles, Box, Tabs } from '@bigcommerce/big-design';
import { theme } from '@bigcommerce/big-design-theme';
import { ThemeProvider } from 'styled-components';
import ProductUpdater from './components/ProductUpdater';
import CategoryMenu from './components/CategoryMenu';

function App() {
    const [activeTab, setActiveTab] = useState('products');

    const items = [
        { id: 'products', title: 'Update Products', ariaControls: 'products-panel' },
        { id: 'categories', title: 'Category Menu', ariaControls: 'categories-panel' }
    ];

    return (
        <ThemeProvider theme={theme}>
            <GlobalStyles />
            <Box padding="medium">
                <Tabs 
                    activeTab={activeTab}
                    items={items}
                    onTabClick={setActiveTab}
                />
                <Box marginTop="medium">
                    {activeTab === 'products' && <ProductUpdater />}
                    {activeTab === 'categories' && <CategoryMenu />}
                </Box>
            </Box>
        </ThemeProvider>
    );
}

export default App;