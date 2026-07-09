import { useContext, useState } from 'react';
import './index.css';
import './produce.css';
import { cartContext } from './App.jsx';
import apiRequest from './apiRequest.jsx';
export default function Produce(props) {
    const { setCart, cart, roles, accessToken, fetchItems } = useContext(cartContext);
    const [quantity, setQuantity] = useState(1);
    const ORDER_API = 'http://localhost:9950/stock';


    return (
        <div className="produce">
            <h1>{props.item.name.toUpperCase()}</h1>
            <h2>${props.item.price.toFixed(2)}</h2>
            <input
                type="number"
                min="1"
                max="100"
                value={quantity}
                onChange={(e) => {e.target.value >= 1? setQuantity(Number(e.target.value)): setQuantity(Number(1))}}
                onFocus={(e) => e.target.select()}
            />
            <button onClick={async () => {
                const itemName = props.item.name.toUpperCase();
                setCart(c => {
                    const existing = c[itemName];
                    // if item already exists in cart, update quantity
                    if (existing) {
                        return {
                            ...c,
                            [itemName]: {
                                ...existing,
                                quantity: existing.quantity + quantity
                            }
                        };
                    }
                    // else add new item to cart
                    return {
                        ...c,
                        [itemName]: {
                            name: itemName,
                            price: props.item.price,
                            quantity: quantity
                        }
                    };
                    
                });
                console.log(cart)
            }}>
                Add to cart
            </button>
            {(roles.includes(5150) || roles.includes(1984)) && 
            <button className='deleteProduce' onClick={ async () => {
                const postOptions = {
                    method: 'DELETE',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${accessToken}`
                    },
                    body: JSON.stringify({name: props.item.name})
                }
                const response = await apiRequest(ORDER_API, postOptions);
                fetchItems();

            }}>Discard</button>
            }
        </div>
    )
}