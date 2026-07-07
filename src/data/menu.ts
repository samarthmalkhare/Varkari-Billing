import { MenuItem, CustomizationOption } from '../types';

const defaultIdliCustomizations = (): CustomizationOption[] => [
  {
    id: 'ghee_level',
    name: 'Ghee Level',
    choices: ['Regular Ghee', 'No Ghee', 'Extra Ghee (+₹15)'],
    selectedChoice: 'Regular Ghee',
    priceModifiers: { 'Extra Ghee (+₹15)': 15, 'No Ghee': 0, 'Regular Ghee': 0 }
  },
  {
    id: 'spiciness',
    name: 'Gunpowder/Podi Spice',
    choices: ['Medium', 'Mild', 'Extra Spicy'],
    selectedChoice: 'Medium'
  },
  {
    id: 'sides',
    name: 'Chutney & Sambar',
    choices: ['Standard Combo', 'Extra Coconut Chutney (+₹10)', 'Extra Sambar (+₹15)'],
    selectedChoice: 'Standard Combo',
    priceModifiers: { 'Standard Combo': 0, 'Extra Coconut Chutney (+₹10)': 10, 'Extra Sambar (+₹15)': 15 }
  }
];

const defaultDrinkCustomizations = (): CustomizationOption[] => [
  {
    id: 'sugar_level',
    name: 'Sugar Level',
    choices: ['Regular Sugar', 'No Sugar', 'Half Sugar'],
    selectedChoice: 'Regular Sugar'
  },
  {
    id: 'drink_temp',
    name: 'Temperature',
    choices: ['Steaming Hot', 'Medium Hot', 'Iced / Cold (+₹10)'],
    selectedChoice: 'Steaming Hot',
    priceModifiers: { 'Steaming Hot': 0, 'Medium Hot': 0, 'Iced / Cold (+₹10)': 10 }
  }
];

const defaultSideCustomizations = (): CustomizationOption[] => [
  {
    id: 'sambar_dip',
    name: 'Serving Style',
    choices: ['Served Separately', 'Sambar Dipped (Sambar Vada)', 'Extra Butter (+₹15)'],
    selectedChoice: 'Served Separately',
    priceModifiers: { 'Served Separately': 0, 'Sambar Dipped (Sambar Vada)': 10, 'Extra Butter (+₹15)': 15 }
  }
];

export const MENU_ITEMS: MenuItem[] = [
  // 1. Classic Steamed Idli
  {
    id: 'classic_idli',
    name: 'Classic Steamed Idli (2 Pcs)',
    description: 'Pillowy-soft steamed rice cakes served hot with fresh coconut chutney, tomato-onion chutney, and traditional lentil sambar.',
    price: 60,
    category: 'Classic Idli',
    image: 'Disc',
    isPopular: true,
    isVegetarian: true,
    customizations: defaultIdliCustomizations()
  },
  // 2. Ghee Podi Idli
  {
    id: 'ghee_podi_idli',
    name: 'Ghee Podi Idli (2 Pcs)',
    description: 'Soft idlis generously coated in aromatic pure cow ghee and freshly ground spicy flaxseed-lentil gunpowder (podi).',
    price: 90,
    category: 'Classic Idli',
    isPopular: true,
    isVegetarian: true,
    customizations: defaultIdliCustomizations().map(c => 
      c.id === 'ghee_level' ? { ...c, selectedChoice: 'Extra Ghee (+₹15)' } : c
    )
  },
  // 3. Kanchipuram Idli
  {
    id: 'kanchipuram_idli',
    name: 'Traditional Kanchipuram Idli',
    description: 'Spiced cylinder-shaped idlis infused with pepper, cumin, dry ginger, and curry leaves, steamed in banana leaves.',
    price: 85,
    category: 'Classic Idli',
    isVegetarian: true,
    customizations: defaultIdliCustomizations()
  },
  // 4. Button Sambar Idli
  {
    id: 'button_sambar_idli',
    name: 'Button Sambar Idli (10 Pcs)',
    description: 'Ten bite-sized mini-idlis floating in a bowl of aromatic piping hot sambar, finished with fresh coriander and ghee.',
    price: 95,
    category: 'Classic Idli',
    isPopular: true,
    isVegetarian: true,
    customizations: defaultIdliCustomizations()
  },
  // 5. Thatte Idli
  {
    id: 'thatte_idli',
    name: 'Karnataka Thatte Idli (1 Pc)',
    description: 'Famous plate-sized thick and porous idli, served with a big dollop of fresh unsalted butter and special potato sagu.',
    price: 75,
    category: 'Specialty Idli',
    isPopular: true,
    isVegetarian: true,
    customizations: [
      {
        id: 'butter_level',
        name: 'Butter Topping',
        choices: ['Standard Butter', 'No Butter', 'Double Butter (+₹20)'],
        selectedChoice: 'Standard Butter',
        priceModifiers: { 'Standard Butter': 0, 'No Butter': 0, 'Double Butter (+₹20)': 20 }
      },
      ...defaultIdliCustomizations().filter(c => c.id !== 'ghee_level')
    ]
  },
  // 6. Rava Idli
  {
    id: 'rava_idli',
    name: 'Ghee Rava Idli',
    description: 'Fragrant semolina steamed cakes cooked with yogurt, mustard seeds, green chillies, curry leaves, and premium cashew nuts.',
    price: 80,
    category: 'Specialty Idli',
    isVegetarian: true,
    customizations: defaultIdliCustomizations()
  },
  // 7. Poha Idli
  {
    id: 'poha_idli',
    name: 'Super Soft Poha Idli (2 Pcs)',
    description: 'Feather-light and melt-in-your-mouth idlis crafted with beaten flat rice (poha) and traditional urad dal batter.',
    price: 70,
    category: 'Specialty Idli',
    isVegetarian: true,
    customizations: defaultIdliCustomizations()
  },
  // 8. Fried Podi Idli
  {
    id: 'fried_podi_idli',
    name: 'Crispy Fried Podi Idli Chunks',
    description: 'Crispy deep-fried idli cubes tossed in spicy homemade gunpowder, lemon juice, curry leaves, and crunchy roasted seeds.',
    price: 110,
    category: 'Specialty Idli',
    isVegetarian: true,
    customizations: [
      {
        id: 'crispiness',
        name: 'Crispiness level',
        choices: ['Extra Crispy', 'Standard Crispy', 'Soft Fried'],
        selectedChoice: 'Standard Crispy'
      },
      ...defaultIdliCustomizations()
    ]
  },
  // 9. Chilli Idli Indo-Chinese
  {
    id: 'chilli_idli',
    name: 'Spicy Chilli Idli (Fusion)',
    description: 'A spicy Indo-Chinese fusion dish: fried mini idli chunks tossed with crispy bell peppers, onions, ginger-garlic, and dark soy.',
    price: 120,
    category: 'Specialty Idli',
    isVegetarian: true,
    customizations: [
      {
        id: 'sauce_style',
        name: 'Sauce Style',
        choices: ['Dry Sauté', 'Semi-Gravy (+₹10)', 'Full Gravy (+₹15)'],
        selectedChoice: 'Dry Sauté',
        priceModifiers: { 'Dry Sauté': 0, 'Semi-Gravy (+₹10)': 10, 'Full Gravy (+₹15)': 15 }
      },
      {
        id: 'spicy_sauce',
        name: 'Sauce Spiciness',
        choices: ['Medium Hot', 'Mild Garlic', 'Fiery Schezwan'],
        selectedChoice: 'Medium Hot'
      }
    ]
  },
  // 10. Sweet Elaneer Idli
  {
    id: 'elaneer_idli',
    name: 'Sweet Tender Coconut Idli (2 Pcs)',
    description: 'A rare sweet idli prepared using natural tender coconut water (elaneer) and freshly scraped sweet coconut flesh.',
    price: 85,
    category: 'Specialty Idli',
    isVegetarian: true,
    customizations: [
      {
        id: 'sweetness',
        name: 'Sweetness',
        choices: ['Normal Sweet', 'Less Sweet', 'Extra Coconut Scrapings (+₹15)'],
        selectedChoice: 'Normal Sweet',
        priceModifiers: { 'Normal Sweet': 0, 'Less Sweet': 0, 'Extra Coconut Scrapings (+₹15)': 15 }
      }
    ]
  },
  // 11. Ragi Millet Idli
  {
    id: 'ragi_idli',
    name: 'High-Fiber Ragi Millet Idli (2 Pcs)',
    description: 'Highly nutritious, mineral-rich idlis prepared from organic ragi (finger millet) and fermented urad lentil batter.',
    price: 75,
    category: 'Healthy Idli',
    isVegetarian: true,
    customizations: defaultIdliCustomizations()
  },
  // 12. Oats & Vegetable Idli
  {
    id: 'oats_idli',
    name: 'Oats & Veggie Fitness Idli (2 Pcs)',
    description: 'Healthy, low-carb idlis featuring ground oats, grated carrots, fresh green peas, sweet corn, and chopped coriander leaves.',
    price: 80,
    category: 'Healthy Idli',
    isVegetarian: true,
    customizations: defaultIdliCustomizations()
  },
  // 13. Curd Idli
  {
    id: 'curd_idli',
    name: 'Tempered Curd Idli (2 Pcs)',
    description: 'Chilled idli cakes fully immersed in whipped sweetened curd, tempered with mustard, red chillies, ginger, and curry leaves.',
    price: 85,
    category: 'Healthy Idli',
    isVegetarian: true,
    customizations: [
      {
        id: 'curd_garnish',
        name: 'Garnishing Combo',
        choices: ['Pomegranate & Boondi', 'Classic Only', 'Extra Crispy Sev (+₹10)'],
        selectedChoice: 'Pomegranate & Boondi',
        priceModifiers: { 'Pomegranate & Boondi': 0, 'Classic Only': 0, 'Extra Crispy Sev (+₹10)': 10 }
      }
    ]
  },
  // 14. Medu Vada
  {
    id: 'medu_vada',
    name: 'Crispy Medu Vada (1 Pc)',
    description: 'Crispy and golden-brown lentil donut fritter, flavored with crushed black pepper, fresh ginger, and green chillies.',
    price: 35,
    category: 'Sides & Sweets',
    isVegetarian: true,
    customizations: defaultSideCustomizations()
  },
  // 15. Sambar Vada
  {
    id: 'sambar_vada',
    name: 'Sambar-Soaked Vada (1 Pc)',
    description: 'Hot medu vada dipped in hot, flavorful sambar, garnished with freshly chopped onions, coriander, and ghee.',
    price: 45,
    category: 'Sides & Sweets',
    isPopular: true,
    isVegetarian: true,
    customizations: defaultSideCustomizations()
  },
  // 16. Pineapple Sheera
  {
    id: 'pineapple_sheera',
    name: 'Pure Ghee Pineapple Sheera',
    description: 'Decadent semolina sweet dish roasted in premium cow ghee, cooked with juicy pineapple bits, saffron, raisins, and cashews.',
    price: 70,
    category: 'Sides & Sweets',
    isPopular: true,
    isVegetarian: true,
    customizations: [
      {
        id: 'sheera_ghee',
        name: 'Ghee Richness',
        choices: ['Standard Ghee', 'Extra Ghee (+₹20)'],
        selectedChoice: 'Standard Ghee',
        priceModifiers: { 'Standard Ghee': 0, 'Extra Ghee (+₹20)': 20 }
      },
      {
        id: 'sheera_nuts',
        name: 'Extra Cashews & Raisins',
        choices: ['Standard Topping', 'Double Premium Dry Fruits (+₹25)'],
        selectedChoice: 'Standard Topping',
        priceModifiers: { 'Standard Topping': 0, 'Double Premium Dry Fruits (+₹25)': 25 }
      }
    ]
  },
  // 17. South Indian Filter Coffee
  {
    id: 'filter_coffee',
    name: 'South Indian Filter Coffee',
    description: 'Premium chicory-infused coffee decoction blended with frothy hot milk, traditionally served in a copper dabarah and tumbler.',
    price: 40,
    category: 'Beverages',
    isPopular: true,
    isVegetarian: true,
    customizations: defaultDrinkCustomizations()
  },
  // 18. Special Masala Chai
  {
    id: 'masala_chai',
    name: 'Ginger Cardamom Masala Chai',
    description: 'Slow-brewed Assam tea leaves infused with fresh ginger, crushed green cardamoms, cinnamon, cloves, and milk.',
    price: 35,
    category: 'Beverages',
    isVegetarian: true,
    customizations: defaultDrinkCustomizations()
  }
];
