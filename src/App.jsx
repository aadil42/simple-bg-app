import React, { useState } from 'react';
import { GlobalStyles, Box, Form, FormGroup, Input, Button, Panel, Text } from '@bigcommerce/big-design';
import { theme } from '@bigcommerce/big-design-theme';
import { ThemeProvider } from 'styled-components';

function App() {
    const [oldName, setOldName] = useState('');
    const [newName, setNewName] = useState('');
    const [message, setMessage] = useState('');

    const handleSubmit = async (e) => {
        console.log('haha');
        e.preventDefault();
        
        const response = await fetch('/update-products', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ oldName, newName })
        });
        
        const result = await response.json();
        setMessage(result.message);
    };


    return (
        <ThemeProvider theme={theme}>
            <GlobalStyles />
            <Box padding="medium">
                <Panel header="Update Product Names">
                    <Form onSubmit={handleSubmit}>
                        <FormGroup>
                            <Input
                                label="Old Product Name"
                                value={oldName}
                                onChange={(e) => setOldName(e.target.value)}
                                required
                            />
                        </FormGroup>
                        <FormGroup>
                            <Input
                                label="New Product Name"
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                required
                            />
                        </FormGroup>
                        <Button type="submit">Update Products</Button>
                    </Form>
                    {message && <Text marginTop="medium">{message}</Text>}
                </Panel>
            </Box>
        </ThemeProvider>
    );
}

export default App;