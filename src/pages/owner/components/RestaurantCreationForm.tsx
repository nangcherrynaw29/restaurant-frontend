import React from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { createRestaurantAPI } from '../../../api/ownerApi' // Import the real API function

// Match your backend types
interface OpeningHour {
    dayOfWeek: string
    startTime: string
    endTime: string
}

interface RestaurantFormData {
    name: string
    address: string
    phoneNumber: string
    typeOfCuisine: string
    defaultDuration: number
    pictureURL: string
    manuallyClosed: boolean
    openingHours: OpeningHour[]
}

interface Props {
    onRestaurantCreated: () => void
}

function RestaurantCreationForm({ onRestaurantCreated }: Props) {
    const {
        register,
        handleSubmit,
        control,
        formState: { errors, isSubmitting }
    } = useForm<RestaurantFormData>({
        defaultValues: {
            name: '',
            address: '',
            phoneNumber: '',
            typeOfCuisine: '',
            defaultDuration: 90,
            pictureURL: '',
            manuallyClosed: false,
            openingHours: [
                { dayOfWeek: 'MONDAY', startTime: '09:00', endTime: '17:00' }
            ]
        }
    })

    // Hook form array for dynamic opening hours
    const { fields, append, remove } = useFieldArray({
        control,
        name: 'openingHours'
    })

    // Days of week for dropdown
    const daysOfWeek = [
        'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY',
        'FRIDAY', 'SATURDAY', 'SUNDAY'
    ]

    const onSubmit = async (data: RestaurantFormData) => {
        try {
            console.log('📤 Submitting restaurant data:', data)

            // No need to handle tokens - axios does it automatically!
            await createRestaurantAPI(data)

            console.log('✅ Restaurant created successfully!')
            onRestaurantCreated()

        } catch (error: any) {
            console.error('❌ Failed to create restaurant:', error)
            alert(error.message || 'Failed to create restaurant. Please try again.')
        }
    }

    // Add new opening hour slot
    const addOpeningHour = () => {
        append({ dayOfWeek: 'MONDAY', startTime: '09:00', endTime: '17:00' })
    }

    return (
        <div style={{ maxWidth: '600px', margin: '0 auto', padding: '20px' }}>
            <h2>Create Your Restaurant</h2>

            <form onSubmit={handleSubmit(onSubmit)}>
                {/* Restaurant Name */}
                <div style={{ marginBottom: '15px' }}>
                    <label>Restaurant Name: </label>
                    <input
                        type="text"
                        {...register('name', { required: 'Restaurant name is required' })}
                        style={{ width: '100%', padding: '8px' }}
                    />
                    {errors.name && <span style={{ color: 'red' }}>{errors.name.message}</span>}
                </div>

                {/* Address */}
                <div style={{ marginBottom: '15px' }}>
                    <label>Address: </label>
                    <input
                        type="text"
                        {...register('address', { required: 'Address is required' })}
                        style={{ width: '100%', padding: '8px' }}
                    />
                    {errors.address && <span style={{ color: 'red' }}>{errors.address.message}</span>}
                </div>

                {/* Phone Number */}
                <div style={{ marginBottom: '15px' }}>
                    <label>Phone Number: </label>
                    <input
                        type="tel"
                        {...register('phoneNumber', { required: 'Phone number is required' })}
                        style={{ width: '100%', padding: '8px' }}
                    />
                    {errors.phoneNumber && <span style={{ color: 'red' }}>{errors.phoneNumber.message}</span>}
                </div>

                {/* Cuisine Type */}
                <div style={{ marginBottom: '15px' }}>
                    <label>Cuisine Type: </label>
                    <select
                        {...register('typeOfCuisine', { required: 'Cuisine type is required' })}
                        style={{ width: '100%', padding: '8px' }}
                    >
                        <option value="">Select cuisine type</option>
                        <option value="Italian">Italian</option>
                        <option value="Chinese">Chinese</option>
                        <option value="Indian">Indian</option>
                        <option value="Mexican">Mexican</option>
                        <option value="American">American</option>
                    </select>
                    {errors.typeOfCuisine && <span style={{ color: 'red' }}>{errors.typeOfCuisine.message}</span>}
                </div>

                {/* Default Duration */}
                <div style={{ marginBottom: '15px' }}>
                    <label>Default Duration (minutes): </label>
                    <input
                        type="number"
                        {...register('defaultDuration', {
                            required: 'Duration is required',
                            min: { value: 1, message: 'Duration must be at least 1 minute' }
                        })}
                        style={{ width: '100%', padding: '8px' }}
                    />
                    {errors.defaultDuration && <span style={{ color: 'red' }}>{errors.defaultDuration.message}</span>}
                </div>

                {/* Image URL */}
                <div style={{ marginBottom: '15px' }}>
                    <label>Restaurant Image URL: </label>
                    <input
                        type="url"
                        {...register('pictureURL')}
                        style={{ width: '100%', padding: '8px' }}
                        placeholder="https://example.com/restaurant-image.jpg"
                    />
                </div>

                {/* Opening Hours Section */}
                <div style={{ marginBottom: '20px' }}>
                    <h3>Opening Hours</h3>

                    {fields.map((field, index) => (
                        <div key={field.id} style={{
                            border: '1px solid #ccc',
                            padding: '10px',
                            marginBottom: '10px',
                            borderRadius: '4px'
                        }}>
                            <div style={{ marginBottom: '10px' }}>
                                <label>Day: </label>
                                <select
                                    {...register(`openingHours.${index}.dayOfWeek` as const)}
                                    style={{ padding: '5px', marginRight: '10px' }}
                                >
                                    {daysOfWeek.map(day => (
                                        <option key={day} value={day}>{day}</option>
                                    ))}
                                </select>

                                <label>From: </label>
                                <input
                                    type="time"
                                    {...register(`openingHours.${index}.startTime` as const)}
                                    style={{ padding: '5px', marginRight: '10px' }}
                                />

                                <label>To: </label>
                                <input
                                    type="time"
                                    {...register(`openingHours.${index}.endTime` as const)}
                                    style={{ padding: '5px', marginRight: '10px' }}
                                />

                                {fields.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => remove(index)}
                                        style={{
                                            padding: '5px 10px',
                                            backgroundColor: '#ff4444',
                                            color: 'white',
                                            border: 'none',
                                            borderRadius: '3px'
                                        }}
                                    >
                                        Remove
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}

                    <button
                        type="button"
                        onClick={addOpeningHour}
                        style={{
                            padding: '8px 15px',
                            backgroundColor: '#28a745',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px'
                        }}
                    >
                        Add Opening Hours
                    </button>
                </div>

                {/* Submit Button */}
                <button
                    type="submit"
                    disabled={isSubmitting}
                    style={{
                        width: '100%',
                        padding: '12px',
                        backgroundColor: isSubmitting ? '#ccc' : '#007bff',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        fontSize: '16px'
                    }}
                >
                    {isSubmitting ? 'Creating Restaurant...' : 'Create Restaurant'}
                </button>
            </form>
        </div>
    )
}

export default RestaurantCreationForm