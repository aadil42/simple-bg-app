import React, { useState, useEffect } from 'react';
import { Box, Panel, Text, Button, Form, FormGroup, Input, ProgressCircle } from '@bigcommerce/big-design';

function CategoryMenu() {
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [newTitle, setNewTitle] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        const response = await fetch('/api/categories');
        const { data } = await response.json();
        console.log('data', data);
        setCategories(data || []);
        setLoading(false);
    };

    const handleCategoryClick = (category) => {
        setSelectedCategory(category);
        setNewTitle('');
        setImageUrl('');
        setMessage('');
    };

    const handleSave = async (e) => {
        e.preventDefault();
        
        const response = await fetch(`/api/categories/${selectedCategory.id}/metafields`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                title: newTitle,
                image: imageUrl
            })
        });
        
        const result = await response.json();
        setMessage(result.message || 'Saved!');
    };

    if (loading) return <ProgressCircle />;

    return (
        <Box padding="medium" display="flex" flexDirection="row">
            <Box width="40%" marginRight="medium">
                <Panel header="Categories">
                    {categories.map(cat => (
                        <Box 
                            key={cat.id} 
                            padding="small" 
                            onClick={() => handleCategoryClick(cat)}
                            style={{ cursor: 'pointer', borderBottom: '1px solid #eee' }}
                        >
                            <Text>{cat.name}</Text>
                        </Box>
                    ))}
                </Panel>
            </Box>

            <Box width="60%">
                {selectedCategory ? (
                    <Panel header={`Edit: ${selectedCategory.name}`}>
                        <Text marginBottom="medium">Current Title: <strong>{selectedCategory.name}</strong></Text>
                        <Form onSubmit={handleSave}>
                            <FormGroup>
                                <Input
                                    label="New Title (optional)"
                                    value={newTitle}
                                    onChange={(e) => setNewTitle(e.target.value)}
                                    placeholder="Leave empty to use default"
                                />
                            </FormGroup>
                            <FormGroup>
                                <Input
                                    label="Image URL"
                                    value={imageUrl}
                                    onChange={(e) => setImageUrl(e.target.value)}
                                    placeholder="https://..."
                                />
                            </FormGroup>
                            <Button type="submit">Save</Button>
                        </Form>
                        {message && <Text marginTop="medium" color="success">{message}</Text>}
                    </Panel>
                ) : (
                    <Panel header="Select a Category">
                        <Text>Click a category on the left to edit</Text>
                    </Panel>
                )}
            </Box>
        </Box>
    );
}

export default CategoryMenu;