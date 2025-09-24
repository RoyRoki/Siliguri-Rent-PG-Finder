import React, { useState, useEffect } from 'react';
import { DAYS_OF_WEEK, MEAL_TYPES, COMMON_MEAL_ITEMS, createDefaultMealPlan } from '../../../utils/pgValidation';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';

const PGMealPlanForm = ({ pg, onSubmit, onCancel }) => {
  const [mealPlan, setMealPlan] = useState(createDefaultMealPlan());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (pg && pg.mealPlan) {
      setMealPlan(pg.mealPlan);
    }
  }, [pg]);

  const handleMealChange = (day, mealType, value) => {
    const items = value.split(',').map(item => item.trim()).filter(item => item);
    setMealPlan(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        [mealType]: items
      }
    }));
  };

  const addCommonItem = (day, mealType, item) => {
    const currentItems = mealPlan[day][mealType] || [];
    if (!currentItems.includes(item)) {
      setMealPlan(prev => ({
        ...prev,
        [day]: {
          ...prev[day],
          [mealType]: [...currentItems, item]
        }
      }));
    }
  };

  const removeItem = (day, mealType, itemToRemove) => {
    setMealPlan(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        [mealType]: prev[day][mealType].filter(item => item !== itemToRemove)
      }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(mealPlan);
    } catch (error) {
      console.error('Meal plan submission error:', error);
    } finally {
      setLoading(false);
    }
  };

  const copyToAllDays = (sourceDay, mealType) => {
    const items = mealPlan[sourceDay][mealType];
    const newMealPlan = { ...mealPlan };
    
    DAYS_OF_WEEK.forEach(day => {
      if (day !== sourceDay) {
        newMealPlan[day] = {
          ...newMealPlan[day],
          [mealType]: [...items]
        };
      }
    });
    
    setMealPlan(newMealPlan);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Weekly Meal Plan for {pg?.title}
        </h3>
        <p className="text-sm text-gray-600">
          Set up the meal plan for each day of the week. You can add multiple items separated by commas.
        </p>
      </div>

      <div className="space-y-6">
        {DAYS_OF_WEEK.map((day) => (
          <Card key={day} className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold text-gray-900">{day}</h4>
              <div className="flex space-x-2">
                <Button
                  type="button"
                  onClick={() => copyToAllDays(day, 'breakfast')}
                  variant="outline"
                  size="sm"
                >
                  Copy Breakfast
                </Button>
                <Button
                  type="button"
                  onClick={() => copyToAllDays(day, 'lunch')}
                  variant="outline"
                  size="sm"
                >
                  Copy Lunch
                </Button>
                <Button
                  type="button"
                  onClick={() => copyToAllDays(day, 'dinner')}
                  variant="outline"
                  size="sm"
                >
                  Copy Dinner
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {Object.entries(MEAL_TYPES).map(([key, mealType]) => (
                <div key={mealType}>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-gray-700 capitalize">
                      {mealType}
                    </label>
                    <span className="text-xs text-gray-500">
                      {mealPlan[day][mealType]?.length || 0} items
                    </span>
                  </div>
                  
                  {/* Current items display */}
                  <div className="mb-2">
                    {mealPlan[day][mealType]?.map((item, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800 mr-1 mb-1"
                      >
                        {item}
                        <button
                          type="button"
                          onClick={() => removeItem(day, mealType, item)}
                          className="ml-1 text-blue-600 hover:text-blue-800"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>

                  {/* Input field */}
                  <input
                    type="text"
                    value={mealPlan[day][mealType]?.join(', ') || ''}
                    onChange={(e) => handleMealChange(day, mealType, e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Rice, Dal, Sabzi"
                  />

                  {/* Common items quick add */}
                  <div className="mt-2">
                    <p className="text-xs text-gray-500 mb-1">Quick add:</p>
                    <div className="flex flex-wrap gap-1">
                      {COMMON_MEAL_ITEMS.slice(0, 5).map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => addCommonItem(day, mealType, item)}
                          className="text-xs px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded text-gray-700"
                        >
                          +{item}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>

      {/* Common Items Reference */}
      <Card className="p-4 bg-gray-50">
        <h4 className="text-sm font-medium text-gray-900 mb-2">Common Meal Items</h4>
        <div className="flex flex-wrap gap-1">
          {COMMON_MEAL_ITEMS.map((item) => (
            <span
              key={item}
              className="text-xs px-2 py-1 bg-white border border-gray-200 rounded text-gray-600"
            >
              {item}
            </span>
          ))}
        </div>
        <p className="text-xs text-gray-500 mt-2">
          Click on any item above to quickly add it to a meal, or type custom items separated by commas.
        </p>
      </Card>

      {/* Form Actions */}
      <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
        <Button
          type="button"
          onClick={onCancel}
          variant="outline"
          disabled={loading}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          disabled={loading}
        >
          {loading ? 'Saving...' : 'Save Meal Plan'}
        </Button>
      </div>
    </form>
  );
};

export default PGMealPlanForm;
