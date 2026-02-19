import React, { useState } from 'react';
import { Box, Form, FormGroup, Input, Button, Panel, Text } from '@bigcommerce/big-design';

function ProductUpdater() {
    const [oldName, setOldName] = useState('');
    const [newName, setNewName] = useState('');
    const [message, setMessage] = useState('');

    const handleSubmit = async (e) => {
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
    );
}

export default ProductUpdater;