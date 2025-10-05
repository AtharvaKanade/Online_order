// Dummy data for development and testing

const dummyRestaurants = [
  {
    _id: "pizza-palace",
    name: "Pizza Palace",
    description: "Authentic Italian pizza with fresh ingredients and traditional recipes. Family-owned since 1985.",
    owner: null, // Will be set when seeded
    address: {
      street: "123 Main Street",
      city: "New York",
      state: "NY",
      zipCode: "10001",
      country: "USA"
    },
    phone: "+1-555-0123",
    email: "info@pizzapalace.com",
    cuisine: ["Italian", "Pizza"],
    priceRange: "$$",
    operatingHours: {
      monday: { open: "11:00", close: "22:00", closed: false },
      tuesday: { open: "11:00", close: "22:00", closed: false },
      wednesday: { open: "11:00", close: "22:00", closed: false },
      thursday: { open: "11:00", close: "22:00", closed: false },
      friday: { open: "11:00", close: "23:00", closed: false },
      saturday: { open: "11:00", close: "23:00", closed: false },
      sunday: { open: "12:00", close: "21:00", closed: false }
    },
    rating: 4.5,
    totalReviews: 128,
    isActive: true,
    isVerified: true,
    deliveryFee: 2.99,
    minimumOrder: 15.00,
    estimatedDeliveryTime: 30,
    menu: [
      {
        category: "Pizza",
        items: [
          {
            _id: "margherita-pizza",
            name: "Margherita Pizza",
            description: "Fresh mozzarella, tomato sauce, and basil on thin crust",
            price: 16.99,
            isAvailable: true,
            isVegetarian: true,
            isVegan: false,
            allergens: ["Dairy", "Gluten"],
            preparationTime: 15
          },
          {
            _id: "pepperoni-pizza",
            name: "Pepperoni Pizza",
            description: "Classic pepperoni with mozzarella and tomato sauce",
            price: 18.99,
            isAvailable: true,
            isVegetarian: false,
            isVegan: false,
            allergens: ["Dairy", "Gluten"],
            preparationTime: 15
          },
          {
            _id: "supreme-pizza",
            name: "Supreme Pizza",
            description: "Pepperoni, sausage, bell peppers, onions, mushrooms, and olives",
            price: 22.99,
            isAvailable: true,
            isVegetarian: false,
            isVegan: false,
            allergens: ["Dairy", "Gluten"],
            preparationTime: 18
          }
        ]
      },
      {
        category: "Pasta",
        items: [
          {
            _id: "spaghetti-carbonara",
            name: "Spaghetti Carbonara",
            description: "Creamy pasta with pancetta, eggs, and parmesan cheese",
            price: 14.99,
            isAvailable: true,
            isVegetarian: false,
            isVegan: false,
            allergens: ["Dairy", "Gluten", "Eggs"],
            preparationTime: 12
          },
          {
            _id: "penne-arrabbiata",
            name: "Penne Arrabbiata",
            description: "Spicy tomato sauce with garlic and red pepper flakes",
            price: 12.99,
            isAvailable: true,
            isVegetarian: true,
            isVegan: true,
            allergens: ["Gluten"],
            preparationTime: 10
          }
        ]
      },
      {
        category: "Appetizers",
        items: [
          {
            _id: "garlic-bread",
            name: "Garlic Bread",
            description: "Toasted bread with garlic butter and herbs",
            price: 6.99,
            isAvailable: true,
            isVegetarian: true,
            isVegan: false,
            allergens: ["Dairy", "Gluten"],
            preparationTime: 8
          },
          {
            name: "Mozzarella Sticks",
            description: "Crispy breaded mozzarella with marinara sauce",
            price: 8.99,
            isAvailable: true,
            isVegetarian: true,
            isVegan: false,
            allergens: ["Dairy", "Gluten"],
            preparationTime: 10
          }
        ]
      }
    ]
  },
  {
    _id: "burger-joint",
    name: "Burger Joint",
    description: "Gourmet burgers made with premium beef and fresh toppings. The best burgers in town!",
    owner: null,
    address: {
      street: "456 Oak Avenue",
      city: "Los Angeles",
      state: "CA",
      zipCode: "90210",
      country: "USA"
    },
    phone: "+1-555-0456",
    email: "orders@burgerjoint.com",
    cuisine: ["American", "Fast Food"],
    priceRange: "$",
    operatingHours: {
      monday: { open: "10:00", close: "22:00", closed: false },
      tuesday: { open: "10:00", close: "22:00", closed: false },
      wednesday: { open: "10:00", close: "22:00", closed: false },
      thursday: { open: "10:00", close: "22:00", closed: false },
      friday: { open: "10:00", close: "23:00", closed: false },
      saturday: { open: "10:00", close: "23:00", closed: false },
      sunday: { open: "11:00", close: "21:00", closed: false }
    },
    rating: 4.2,
    totalReviews: 89,
    isActive: true,
    isVerified: true,
    deliveryFee: 1.99,
    minimumOrder: 10.00,
    estimatedDeliveryTime: 25,
    menu: [
      {
        category: "Burgers",
        items: [
          {
            _id: "classic-cheeseburger",
            name: "Classic Cheeseburger",
            description: "Beef patty with lettuce, tomato, onion, pickles, and cheese",
            price: 9.99,
            isAvailable: true,
            isVegetarian: false,
            isVegan: false,
            allergens: ["Dairy", "Gluten"],
            preparationTime: 12
          },
          {
            name: "Bacon BBQ Burger",
            description: "Beef patty with bacon, BBQ sauce, onion rings, and cheddar",
            price: 12.99,
            isAvailable: true,
            isVegetarian: false,
            isVegan: false,
            allergens: ["Dairy", "Gluten"],
            preparationTime: 15
          },
          {
            name: "Veggie Burger",
            description: "Plant-based patty with lettuce, tomato, and avocado",
            price: 10.99,
            isAvailable: true,
            isVegetarian: true,
            isVegan: true,
            allergens: ["Gluten"],
            preparationTime: 10
          }
        ]
      },
      {
        category: "Sides",
        items: [
          {
            name: "French Fries",
            description: "Crispy golden fries seasoned to perfection",
            price: 3.99,
            isAvailable: true,
            isVegetarian: true,
            isVegan: true,
            allergens: [],
            preparationTime: 5
          },
          {
            name: "Onion Rings",
            description: "Beer-battered onion rings with ranch dipping sauce",
            price: 4.99,
            isAvailable: true,
            isVegetarian: true,
            isVegan: false,
            allergens: ["Gluten", "Dairy"],
            preparationTime: 8
          }
        ]
      },
      {
        category: "Drinks",
        items: [
          {
            name: "Soft Drink",
            description: "Coca-Cola, Sprite, or other fountain drinks",
            price: 2.49,
            isAvailable: true,
            isVegetarian: true,
            isVegan: true,
            allergens: [],
            preparationTime: 1
          },
          {
            name: "Milkshake",
            description: "Hand-spun milkshake in vanilla, chocolate, or strawberry",
            price: 4.99,
            isAvailable: true,
            isVegetarian: true,
            isVegan: false,
            allergens: ["Dairy"],
            preparationTime: 3
          }
        ]
      }
    ]
  },
  {
    _id: "sushi-master",
    name: "Sushi Master",
    description: "Premium sushi and Japanese cuisine prepared by master chefs. Fresh fish delivered daily.",
    owner: null,
    address: {
      street: "789 Pine Street",
      city: "San Francisco",
      state: "CA",
      zipCode: "94102",
      country: "USA"
    },
    phone: "+1-555-0789",
    email: "info@sushimaster.com",
    cuisine: ["Japanese", "Sushi"],
    priceRange: "$$$",
    operatingHours: {
      monday: { open: "11:30", close: "21:30", closed: false },
      tuesday: { open: "11:30", close: "21:30", closed: false },
      wednesday: { open: "11:30", close: "21:30", closed: false },
      thursday: { open: "11:30", close: "21:30", closed: false },
      friday: { open: "11:30", close: "22:30", closed: false },
      saturday: { open: "12:00", close: "22:30", closed: false },
      sunday: { open: "12:00", close: "21:00", closed: false }
    },
    rating: 4.8,
    totalReviews: 156,
    isActive: true,
    isVerified: true,
    deliveryFee: 3.99,
    minimumOrder: 25.00,
    estimatedDeliveryTime: 35,
    menu: [
      {
        category: "Sushi Rolls",
        items: [
          {
            _id: "california-roll",
            name: "California Roll",
            description: "Crab, avocado, and cucumber wrapped in seaweed and rice",
            price: 8.99,
            isAvailable: true,
            isVegetarian: false,
            isVegan: false,
            allergens: ["Shellfish"],
            preparationTime: 8
          },
          {
            name: "Spicy Tuna Roll",
            description: "Fresh tuna with spicy mayo and cucumber",
            price: 12.99,
            isAvailable: true,
            isVegetarian: false,
            isVegan: false,
            allergens: ["Fish"],
            preparationTime: 10
          },
          {
            name: "Avocado Roll",
            description: "Creamy avocado wrapped in seasoned rice",
            price: 6.99,
            isAvailable: true,
            isVegetarian: true,
            isVegan: true,
            allergens: [],
            preparationTime: 5
          }
        ]
      },
      {
        category: "Sashimi",
        items: [
          {
            name: "Salmon Sashimi",
            description: "Fresh salmon slices served with wasabi and soy sauce",
            price: 14.99,
            isAvailable: true,
            isVegetarian: false,
            isVegan: false,
            allergens: ["Fish"],
            preparationTime: 3
          },
          {
            name: "Tuna Sashimi",
            description: "Premium tuna slices with traditional accompaniments",
            price: 16.99,
            isAvailable: true,
            isVegetarian: false,
            isVegan: false,
            allergens: ["Fish"],
            preparationTime: 3
          }
        ]
      },
      {
        category: "Hot Dishes",
        items: [
          {
            name: "Chicken Teriyaki",
            description: "Grilled chicken with teriyaki sauce and steamed vegetables",
            price: 13.99,
            isAvailable: true,
            isVegetarian: false,
            isVegan: false,
            allergens: ["Soy"],
            preparationTime: 15
          },
          {
            name: "Vegetable Tempura",
            description: "Lightly battered and fried mixed vegetables",
            price: 9.99,
            isAvailable: true,
            isVegetarian: true,
            isVegan: true,
            allergens: ["Gluten"],
            preparationTime: 12
          }
        ]
      }
    ]
  },
  {
    _id: "taco-fiesta",
    name: "Taco Fiesta",
    description: "Authentic Mexican food with fresh ingredients and traditional recipes from Mexico City.",
    owner: null,
    address: {
      street: "321 Elm Street",
      city: "Austin",
      state: "TX",
      zipCode: "78701",
      country: "USA"
    },
    phone: "+1-555-0321",
    email: "hola@tacofiesta.com",
    cuisine: ["Mexican"],
    priceRange: "$$",
    operatingHours: {
      monday: { open: "10:00", close: "21:00", closed: false },
      tuesday: { open: "10:00", close: "21:00", closed: false },
      wednesday: { open: "10:00", close: "21:00", closed: false },
      thursday: { open: "10:00", close: "21:00", closed: false },
      friday: { open: "10:00", close: "22:00", closed: false },
      saturday: { open: "10:00", close: "22:00", closed: false },
      sunday: { open: "11:00", close: "20:00", closed: false }
    },
    rating: 4.3,
    totalReviews: 94,
    isActive: true,
    isVerified: true,
    deliveryFee: 2.49,
    minimumOrder: 12.00,
    estimatedDeliveryTime: 20,
    menu: [
      {
        category: "Tacos",
        items: [
          {
            name: "Carne Asada Taco",
            description: "Grilled beef with cilantro, onions, and lime",
            price: 3.99,
            isAvailable: true,
            isVegetarian: false,
            isVegan: false,
            allergens: ["Gluten"],
            preparationTime: 8
          },
          {
            name: "Al Pastor Taco",
            description: "Marinated pork with pineapple, cilantro, and onions",
            price: 3.79,
            isAvailable: true,
            isVegetarian: false,
            isVegan: false,
            allergens: ["Gluten"],
            preparationTime: 8
          },
          {
            name: "Black Bean Taco",
            description: "Seasoned black beans with cheese, lettuce, and tomato",
            price: 3.49,
            isAvailable: true,
            isVegetarian: true,
            isVegan: false,
            allergens: ["Dairy", "Gluten"],
            preparationTime: 6
          }
        ]
      },
      {
        category: "Burritos",
        items: [
          {
            name: "Chicken Burrito",
            description: "Grilled chicken, rice, beans, cheese, and salsa",
            price: 9.99,
            isAvailable: true,
            isVegetarian: false,
            isVegan: false,
            allergens: ["Dairy", "Gluten"],
            preparationTime: 12
          },
          {
            name: "Veggie Burrito",
            description: "Grilled vegetables, rice, beans, and guacamole",
            price: 8.99,
            isAvailable: true,
            isVegetarian: true,
            isVegan: true,
            allergens: ["Gluten"],
            preparationTime: 10
          }
        ]
      },
      {
        category: "Sides",
        items: [
          {
            name: "Chips & Guacamole",
            description: "Fresh tortilla chips with homemade guacamole",
            price: 5.99,
            isAvailable: true,
            isVegetarian: true,
            isVegan: true,
            allergens: [],
            preparationTime: 5
          },
          {
            name: "Mexican Rice",
            description: "Traditional Mexican rice with tomatoes and spices",
            price: 3.49,
            isAvailable: true,
            isVegetarian: true,
            isVegan: true,
            allergens: [],
            preparationTime: 8
          }
        ]
      }
    ]
  },
  {
    _id: "green-garden-cafe",
    name: "Green Garden Cafe",
    description: "Healthy, organic, and delicious vegetarian and vegan options. Locally sourced ingredients.",
    owner: null,
    address: {
      street: "654 Maple Avenue",
      city: "Portland",
      state: "OR",
      zipCode: "97205",
      country: "USA"
    },
    phone: "+1-555-0654",
    email: "hello@greengardencafe.com",
    cuisine: ["Vegetarian", "Vegan", "Healthy"],
    priceRange: "$$",
    operatingHours: {
      monday: { open: "08:00", close: "20:00", closed: false },
      tuesday: { open: "08:00", close: "20:00", closed: false },
      wednesday: { open: "08:00", close: "20:00", closed: false },
      thursday: { open: "08:00", close: "20:00", closed: false },
      friday: { open: "08:00", close: "21:00", closed: false },
      saturday: { open: "09:00", close: "21:00", closed: false },
      sunday: { open: "09:00", close: "19:00", closed: false }
    },
    rating: 4.6,
    totalReviews: 112,
    isActive: true,
    isVerified: true,
    deliveryFee: 2.99,
    minimumOrder: 15.00,
    estimatedDeliveryTime: 25,
    menu: [
      {
        category: "Salads",
        items: [
          {
            name: "Quinoa Power Bowl",
            description: "Quinoa, mixed greens, avocado, cherry tomatoes, and tahini dressing",
            price: 12.99,
            isAvailable: true,
            isVegetarian: true,
            isVegan: true,
            allergens: ["Nuts"],
            preparationTime: 10
          },
          {
            name: "Caesar Salad",
            description: "Romaine lettuce, croutons, parmesan, and caesar dressing",
            price: 10.99,
            isAvailable: true,
            isVegetarian: true,
            isVegan: false,
            allergens: ["Dairy", "Gluten"],
            preparationTime: 8
          }
        ]
      },
      {
        category: "Sandwiches",
        items: [
          {
            name: "Avocado Toast",
            description: "Smashed avocado on whole grain toast with tomato and microgreens",
            price: 8.99,
            isAvailable: true,
            isVegetarian: true,
            isVegan: true,
            allergens: ["Gluten"],
            preparationTime: 7
          },
          {
            name: "Veggie Wrap",
            description: "Hummus, mixed vegetables, and feta in a whole wheat wrap",
            price: 9.99,
            isAvailable: true,
            isVegetarian: true,
            isVegan: false,
            allergens: ["Dairy", "Gluten"],
            preparationTime: 9
          }
        ]
      },
      {
        category: "Smoothies",
        items: [
          {
            name: "Green Goddess",
            description: "Spinach, banana, pineapple, and almond milk",
            price: 6.99,
            isAvailable: true,
            isVegetarian: true,
            isVegan: true,
            allergens: ["Nuts"],
            preparationTime: 3
          },
          {
            name: "Berry Blast",
            description: "Mixed berries, yogurt, and honey",
            price: 7.49,
            isAvailable: true,
            isVegetarian: true,
            isVegan: false,
            allergens: ["Dairy"],
            preparationTime: 3
          }
        ]
      }
    ]
  }
];

module.exports = {
  dummyRestaurants
};
