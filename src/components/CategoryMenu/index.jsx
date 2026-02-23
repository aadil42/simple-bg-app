import React, { useState, useEffect } from 'react';
import { Box, Panel, Text, Button, Form, FormGroup, Input, ProgressCircle } from '@bigcommerce/big-design';

function CategoryMenu() {
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [desktopTitle, setDesktopTitle] = useState('');
    const [desktopImage, setDesktopImage] = useState('');
    const [mobileTitle, setMobileTitle] = useState('');
    const [mobileImage, setMobileImage] = useState('');
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        const response = await fetch('/api/categories');
        const { data } = await response.json();
        setCategories(data || []);
        setLoading(false);
    };

    const handleCategoryClick = async (category) => {
        setSelectedCategory(category);
        setMessage('');
        
        // Fetch existing metafields for this category
        const response = await fetch(`/api/categories/${category.id}/metafields`);
        const { data } = await response.json();
        
        if (data && data.length > 0) {
            const config = JSON.parse(data[0].value);
            setDesktopTitle(config.desktop?.title || '');
            setDesktopImage(config.desktop?.image_url || '');
            setMobileTitle(config.mobile?.title || '');
            setMobileImage(config.mobile?.image_url || '');
        } else {
            // Reset form if no metafields exist
            setDesktopTitle('');
            setDesktopImage('');
            setMobileTitle('');
            setMobileImage('');
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        
        const config = {
            desktop: {
                title: desktopTitle,
                image_url: desktopImage
            },
            mobile: {
                title: mobileTitle,
                image_url: mobileImage
            }
        };

        const response = await fetch(`/api/categories/${selectedCategory.id}/metafields`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(config)
        });
        
        const result = await response.json();
        setMessage(result.message || 'Saved successfully!');
    };

    if (loading) return <ProgressCircle />;

    return (
        <Box padding="medium" display="flex" flexDirection="row" style={{ gap: '20px' }}>
            <Box style={{ flex: '0 0 40%' }}>
                <Panel header="Categories">
                    {categories.map(cat => (
                        <Box 
                            key={cat.id} 
                            padding="small" 
                            onClick={() => handleCategoryClick(cat)}
                            style={{ 
                                cursor: 'pointer', 
                                borderBottom: '1px solid #eee',
                                backgroundColor: selectedCategory?.id === cat.id ? '#f0f0f0' : 'transparent'
                            }}
                        >
                            <Text>{cat.name}</Text>
                        </Box>
                    ))}
                </Panel>
            </Box>

            <Box style={{ flex: '1' }}>
                {selectedCategory ? (
                    <Panel header={`Edit Navigation: ${selectedCategory.name}`}>
                        <Text marginBottom="medium">
                            Category Name (BigCommerce): <strong>{selectedCategory.name}</strong>
                        </Text>
                        
                        <Form onSubmit={handleSave}>
                            {/* <Text bold marginTop="medium" marginBottom="small">Desktop Navigation</Text>
                            <FormGroup>
                                <Input
                                    label="Title (Desktop)"
                                    value={desktopTitle}
                                    onChange={(e) => setDesktopTitle(e.target.value)}
                                    placeholder="Leave empty to use category name"
                                />
                            </FormGroup>
                            <FormGroup>
                                <Input
                                    label="Image URL (Desktop)"
                                    value={desktopImage}
                                    onChange={(e) => setDesktopImage(e.target.value)}
                                    placeholder="https://..."
                                />
                            </FormGroup> */}

                            <Text bold marginTop="medium" marginBottom="small">Mobile Navigation</Text>
                            <FormGroup>
                                <Input
                                    label="Title (Mobile)"
                                    value={mobileTitle}
                                    onChange={(e) => setMobileTitle(e.target.value)}
                                    placeholder="Leave empty to use category name"
                                />
                            </FormGroup>
                            <FormGroup>
                                <Input
                                    label="Image URL (Mobile)"
                                    value={mobileImage}
                                    onChange={(e) => setMobileImage(e.target.value)}
                                    placeholder="https://..."
                                />
                            </FormGroup>

                            <Button type="submit">Save Navigation Config</Button>
                        </Form>
                        
                        {message && <Text marginTop="medium" color="success">{message}</Text>}
                    </Panel>
                ) : (
                    <Panel header="Select a Category">
                        <Text>Click a category on the left to customize its navigation display</Text>
                    </Panel>
                )}
            </Box>
        </Box>
    );
}

export default CategoryMenu;