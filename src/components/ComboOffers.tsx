import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import { Gift, Plus, Minus, Clock, DollarSign, Percent, Heart, Star } from 'lucide-react';
import { MenuItem } from '../utils/supabase/client';
import { toast } from 'sonner@2.0.3';

interface ComboOffersProps {
  items: MenuItem[];
  cart: Record<string, number>;
  onAddToCart: (itemId: string) => void;
  onRemoveFromCart: (itemId: string) => void;
}

interface ComboOffer {
  id: string;
  name: string;
  description: string;
  itemIds: string[];
  originalPrice: number;
  comboPrice: number;
  discount: number;
  discountPercentage: number;
  category: 'meal' | 'snack' | 'beverage' | 'breakfast';
  isTimeBound: boolean;
  availableFrom?: string;
  availableTo?: string;
  popularity: 'hot' | 'new' | 'trending';
  tags: string[];
}

export function ComboOffers({ items, cart, onAddToCart, onRemoveFromCart }: ComboOffersProps) {
  const [comboOffers, setComboOffers] = useState<ComboOffer[]>([]);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const combos: ComboOffer[] = [
      {
        id: 'combo-1',
        name: 'Complete Breakfast Combo',
        description: 'Perfect start to your day with fresh paratha, chai, and a side',
        itemIds: ['1', '12'], // Aloo Paratha + Chai
        originalPrice: 55,
        comboPrice: 45,
        discount: 10,
        discountPercentage: 18,
        category: 'breakfast',
        isTimeBound: true,
        availableFrom: '07:00',
        availableTo: '11:00',
        popularity: 'hot',
        tags: ['Morning Special', 'Energy Boost']
      },
      {
        id: 'combo-2',
        name: 'Snack Attack Combo',
        description: 'Best of both worlds - crispy samosa with refreshing drink',
        itemIds: ['8', '15'], // Samosa + Fresh Lime
        originalPrice: 35,
        comboPrice: 28,
        discount: 7,
        discountPercentage: 20,
        category: 'snack',
        isTimeBound: false,
        popularity: 'trending',
        tags: ['Crispy', 'Refreshing']
      },
      {
        id: 'combo-3',
        name: 'Hearty Lunch Deal',
        description: 'Satisfying meal with dal rice and a refreshing beverage',
        itemIds: ['4', '14'], // Dal Rice + Cold Coffee
        originalPrice: 95,
        comboPrice: 75,
        discount: 20,
        discountPercentage: 21,
        category: 'meal',
        isTimeBound: true,
        availableFrom: '12:00',
        availableTo: '16:00',
        popularity: 'hot',
        tags: ['Filling', 'Nutritious']
      },
      {
        id: 'combo-4',
        name: 'Street Food Special',
        description: 'Mumbai street food experience with pav bhaji and masala chai',
        itemIds: ['9', '12'], // Pav Bhaji + Chai
        originalPrice: 65,
        comboPrice: 55,
        discount: 10,
        discountPercentage: 15,
        category: 'meal',
        isTimeBound: true,
        availableFrom: '14:00',
        availableTo: '18:00',
        popularity: 'hot',
        tags: ['Street Food', 'Spicy']
      },
      {
        id: 'combo-5',
        name: 'Evening Comfort Combo',
        description: 'Perfect evening snack with hot maggi and refreshing lime water',
        itemIds: ['10', '15'], // Maggi + Fresh Lime
        originalPrice: 55,
        comboPrice: 45,
        discount: 10,
        discountPercentage: 18,
        category: 'snack',
        isTimeBound: true,
        availableFrom: '16:00',
        availableTo: '20:00',
        popularity: 'new',
        tags: ['Comfort Food', 'Light']
      },
      {
        id: 'combo-6',
        name: 'Study Fuel Combo',
        description: 'Keep your energy up with grilled sandwich and cold coffee',
        itemIds: ['11', '14'], // Sandwich + Cold Coffee
        originalPrice: 75,
        comboPrice: 62,
        discount: 13,
        discountPercentage: 17,
        category: 'snack',
        isTimeBound: false,
        popularity: 'trending',
        tags: ['Brain Food', 'Caffeine']
      }
    ];

    setComboOffers(combos);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const isComboAvailable = (combo: ComboOffer) => {
    if (!combo.isTimeBound) return true;
    
    const currentTimeString = currentTime.toTimeString().slice(0, 5);
    return currentTimeString >= combo.availableFrom! && currentTimeString <= combo.availableTo!;
  };

  const getComboItemsInCart = (combo: ComboOffer) => {
    const itemsInCart = combo.itemIds.filter(itemId => cart[itemId] > 0);
    const minQuantity = Math.min(...combo.itemIds.map(itemId => cart[itemId] || 0));
    return { itemsInCart, completeComboCount: minQuantity };
  };

  const addComboToCart = (combo: ComboOffer) => {
    combo.itemIds.forEach(itemId => {
      onAddToCart(itemId);
    });
    toast.success(`🎁 ${combo.name} combo added! You saved ₹${combo.discount}!`);
  };

  const removeComboFromCart = (combo: ComboOffer) => {
    combo.itemIds.forEach(itemId => {
      onRemoveFromCart(itemId);
    });
  };

  const getPopularityIcon = (popularity: string) => {
    switch (popularity) {
      case 'hot': return { icon: <Star className="h-3 w-3 fill-current" />, color: 'bg-red-500 text-white' };
      case 'new': return { icon: <Gift className="h-3 w-3" />, color: 'bg-green-500 text-white' };
      case 'trending': return { icon: <Heart className="h-3 w-3" />, color: 'bg-purple-500 text-white' };
      default: return { icon: <Star className="h-3 w-3" />, color: 'bg-gray-500 text-white' };
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'breakfast': return 'from-yellow-500 to-orange-500';
      case 'meal': return 'from-green-500 to-blue-500';
      case 'snack': return 'from-purple-500 to-pink-500';
      case 'beverage': return 'from-blue-500 to-cyan-500';
      default: return 'from-gray-500 to-slate-500';
    }
  };

  if (comboOffers.length === 0) {
    return null;
  }

  return (
    <div className="mb-8">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-br from-green-500 to-blue-500 rounded-xl shadow-lg">
            <Gift className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
              🎁 Combo Offers & Deals
            </h2>
            <p className="text-sm text-gray-600">
              Save more with our carefully crafted meal combinations
            </p>
          </div>
        </div>
        <Badge className="bg-gradient-to-r from-green-500 to-blue-500 text-white">
          <Percent className="h-3 w-3 mr-1" />
          Great Savings
        </Badge>
      </div>

      {/* Combo Offers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {comboOffers.map((combo) => {
          const available = isComboAvailable(combo);
          const { completeComboCount } = getComboItemsInCart(combo);
          const popularityInfo = getPopularityIcon(combo.popularity);
          
          // Get combo items details
          const comboItems = combo.itemIds.map(id => items.find(item => item.id === id)).filter(Boolean);
          
          return (
            <Card 
              key={combo.id} 
              className={`relative overflow-hidden border-2 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 ${
                available 
                  ? 'border-green-200 bg-gradient-to-br from-green-50 via-blue-50 to-purple-50' 
                  : 'border-gray-200 bg-gray-50'
              }`}
            >
              {/* Popularity Badge */}
              <div className="absolute top-3 right-3 z-10">
                <Badge className={popularityInfo.color}>
                  {popularityInfo.icon}
                  <span className="ml-1 capitalize">{combo.popularity}</span>
                </Badge>
              </div>

              {/* Animated background pattern */}
              <div className={`absolute inset-0 bg-gradient-to-r ${getCategoryColor(combo.category)}/5 ${
                available ? 'animate-pulse' : ''
              }`}></div>

              <CardHeader className="pb-3 relative z-10">
                <div className="flex items-center gap-2 mb-2">
                  <Gift className="h-5 w-5 text-green-600" />
                  <CardTitle className="text-lg">{combo.name}</CardTitle>
                </div>
                <p className="text-sm text-gray-600">{combo.description}</p>
                
                {/* Time availability */}
                {combo.isTimeBound && (
                  <div className="flex items-center gap-2 mt-2">
                    <Clock className="h-4 w-4 text-blue-600" />
                    <span className="text-sm text-blue-600 font-medium">
                      Available: {combo.availableFrom} - {combo.availableTo}
                    </span>
                  </div>
                )}
              </CardHeader>

              <CardContent className="space-y-4 relative z-10">
                {/* Combo Items */}
                <div className="space-y-2">
                  <h4 className="font-semibold text-gray-800 text-sm">Includes:</h4>
                  {comboItems.map((item, index) => (
                    <div key={item?.id} className="flex items-center justify-between">
                      <span className="text-sm text-gray-700">• {item?.name}</span>
                      <span className="text-sm text-gray-500">₹{item?.price}</span>
                    </div>
                  ))}
                  
                  <Separator className="my-2" />
                </div>

                {/* Pricing */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Regular Price:</span>
                    <span className="text-lg text-gray-500 line-through">₹{combo.originalPrice}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-800">Combo Price:</span>
                    <span className="text-2xl font-bold text-green-600">₹{combo.comboPrice}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-green-600 font-medium">You Save:</span>
                    <div className="flex items-center gap-2">
                      <span className="text-green-600 font-bold">₹{combo.discount}</span>
                      <Badge className="bg-green-100 text-green-800 text-xs">
                        {combo.discountPercentage}% OFF
                      </Badge>
                    </div>
                  </div>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-1">
                  {combo.tags.map((tag, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>

                {/* Add to Cart Controls */}
                <div className="pt-2">
                  {available ? (
                    completeComboCount === 0 ? (
                      <Button
                        onClick={() => addComboToCart(combo)}
                        className={`w-full bg-gradient-to-r ${getCategoryColor(combo.category)} hover:shadow-lg text-white font-bold py-3 transform transition-all duration-200 hover:scale-105`}
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Add Combo - ₹{combo.comboPrice}
                      </Button>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex items-center justify-center gap-3">
                          <Button
                            onClick={() => removeComboFromCart(combo)}
                            size="sm"
                            variant="outline"
                            className="h-10 w-10 p-0 border-green-300 hover:bg-green-50"
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="w-12 text-center font-bold text-lg">{completeComboCount}</span>
                          <Button
                            onClick={() => addComboToCart(combo)}
                            size="sm"
                            variant="outline"
                            className="h-10 w-10 p-0 border-green-300 hover:bg-green-50"
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                        
                        <div className="text-center p-3 bg-green-50 rounded-lg border border-green-200">
                          <div className="text-sm text-green-700">Combo Total</div>
                          <div className="font-bold text-green-800 text-lg">
                            ₹{(combo.comboPrice * completeComboCount).toFixed(0)}
                          </div>
                          <div className="text-xs text-green-600">
                            Savings: ₹{(combo.discount * completeComboCount).toFixed(0)}
                          </div>
                        </div>
                      </div>
                    )
                  ) : (
                    <Button
                      disabled
                      className="w-full bg-gray-300 text-gray-500 cursor-not-allowed"
                    >
                      <Clock className="h-4 w-4 mr-2" />
                      Available {combo.availableFrom} - {combo.availableTo}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Info Section */}
      <div className="mt-6 p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border border-green-200">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-green-200 rounded-full">
            <Gift className="h-4 w-4 text-green-700" />
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-green-900 mb-1">Smart Combo Benefits</h4>
            <ul className="text-sm text-green-800 space-y-1">
              <li>• Save money with thoughtfully paired items</li>
              <li>• Balanced nutrition with complete meal combinations</li>
              <li>• Time-specific combos for optimal freshness</li>
              <li>• Popular combinations loved by students and staff</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}