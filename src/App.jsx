import { useState, createContext, useEffect } from 'react';
import './App.css';
import './produce.css';
import Produce from './produce.jsx';
import apiRequest from './apiRequest.jsx';
import { jwtDecode } from 'jwt-decode';

export const cartContext = createContext()


export default function App() {
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const INVENTORY_API = 'http://localhost:9950/inventory';
  const STOCK_API = 'http://localhost:9950/stock';
  const REGISTER_API = 'http://localhost:9950/register';
  const LOGIN_API = 'http://localhost:9950/auth';
  const LOGOUT_API = 'http://localhost:9950/logout';
  const ORDER_API = 'http://localhost:9950/order';
  const [count, setCount] = useState(0);
  const [cart, setCart] = useState({});
  const [fetchError, setFetchError] = useState(null);
  const [loggedIn, setLoggedIn] = useState(false);
  const [userName, setUserName] = useState();
  const [accessToken, setAccessToken] = useState(null);
  const [roles, setRoles] = useState([]);
  const [items, setItems] = useState([]);

  const fetchItems = async () => {
    try {
      const response = await fetch(INVENTORY_API);
      if(!response.ok) throw Error('Did not receive expected data');
      const listItems = await response.json();
      console.log(listItems);
      setItems(listItems);
      setFetchError(null);
    } catch (err) {
      setFetchError(err.message);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [])

  function itemsToDisplay(item, index) {
      return(
            <Produce key={index} item={item} />
      );
  }
  function cartToDisplay([name, item]) {
    return(
          <div key={name} className="cartItem">
            <h3>{name}</h3>
            <div style={{display: 'flex'}}>
              <p>
              Quantity:
              </p>
              <input
                type='number'
                min={1}
                value={item.quantity}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  const newQty = val >= 1 ? val : 1;
                  setCart(prev => ({
                    ...prev,
                    [name]: {
                      ...prev[name],
                      quantity: newQty
                    }
                  }));
                }}
                onFocus={(e) => e.target.select()}
              />
            </div>
            
            <p>
            ${(item.price * item.quantity).toFixed(2)}
            </p>
            <button onClick={() => setCart(prev => {
              const copy = { ...prev };
              delete copy[name];
              return copy;
            })}>Discard</button>
          </div>
    );
  }

  async function handleLogin() {
    const user = document.getElementById('loginUser').value;
    const pwd = document.getElementById('loginPassword').value;
    const postOptions = {
      headers: {
        'Content-Type': 'application/json'
      },
      method: 'POST',
      body: JSON.stringify({'user': user, 'pwd': pwd}),
      credentials: 'include'
    }
    const result = await apiRequest(LOGIN_API, postOptions);
    if(!result.ok) {
      setFetchError(result.message || 'Login failed');
    }
    else{
      const token = result.data.accessToken;
      const decoded = jwtDecode(token);
      const userRoles = decoded.UserInfo.roles || [];

      setAccessToken(result.data.accessToken);
      setRoles(userRoles);
      setUserName(user);
      setLoggedIn(true);
      setFetchError(null);
      console.log(result.data.accessToken);
      console.log(userRoles);
    }
  }
  
  async function handleRegister() {
    const user = document.getElementById('registerUser').value;
    const pwd = document.getElementById('registerPassword').value;
    const postOptions = {
      headers: {
        'Content-Type': 'application/json'
      },
      method: 'POST',
      body: JSON.stringify({'user': user, 'pwd': pwd}),
      credentials: 'include'
    }
    const result = await apiRequest(REGISTER_API, postOptions);
    if(!result.ok) {
      setFetchError(result.message || 'Registration failed');
    }
  }

  function handleLogout() {
    const postOptions = {
      method: 'GET',
      credentials: 'include'
    }
    apiRequest(LOGOUT_API, postOptions);
    setLoggedIn(false);
    setAccessToken(null);
    setRoles([]);
  }

  async function createProduce(){
    const itemName = document.getElementById('newName').value;
    const price = document.getElementById('newPrice').value;
    const stock = document.getElementById('newStock').value;
    const newProduce = {
      name: itemName,
      price: price,
      stock: stock
    }
    const postOptions = {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`
      },
      method: 'POST',
      body: JSON.stringify(newProduce),
      credentials: 'include'
    }

    const response = await apiRequest(STOCK_API, postOptions);
    
    if(!response.ok) {
      setFetchError(response.message || 'Failed to add produce');
      alert(`Error: ${response.message || 'Failed to add produce'}`);
    }
  }
  
  async function handleCheckout() {
    const postOptions = {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`

      },
      method: 'POST',
      body: JSON.stringify(cart),
      credentials: 'include'
    }
    const response = await apiRequest(ORDER_API, postOptions);
    if(!response.ok) {
      setFetchError(response.message || 'Checkout failed');
      alert(`Error: ${response.message || 'Checkout failed'}`);
      return
    }
    alert(`Thank you for your purchase of $${Object.values(cart).reduce((total, item) => total + item.price * item.quantity, 0).toFixed(2)}!`);
    setCart({});
  }

  return (
    <>
      <div className="titleContainer">
        <h1 className="title"> Super Golden Supermarket</h1>
        <div className="loginRegister"> 
          <button onClick={async () => {fetch('http://localhost:9950/refresh', {method: 'GET', credentials: 'include'})}}>Refresh</button>
          <div className="authWrap">
            {loggedIn && (<h2>Hi, {userName}</h2>)}
            {loggedIn && (<button className='Auth' onClick={handleLogout}>Logout</button>)}
            {!loggedIn && (<button className="Auth" onClick={() => { setShowLogin(s => !s); setShowRegister(false); }}>Login</button>)}

            {showLogin && (
              <div className="popup">
                <h3>Login</h3>
                <form onSubmit={(e) => { e.preventDefault(); setShowLogin(false); }}>
                  <input name="username" placeholder="Username" id="loginUser" />
                  <input name="password" type="password" placeholder="Password" id="loginPassword" />
                  <div style={{display: 'flex', gap: '8px', marginTop: '8px'}}>
                    <button type="submit" onClick={handleLogin}>Submit</button>
                    <button type="button" onClick={() => setShowLogin(false)}>Close</button>
                  </div>
                </form>
              </div>
            )}

          </div>
          <div className="authWrap">
            {!loggedIn && (<button className="Auth" onClick={() => { setShowRegister(s => !s); setShowLogin(false); }}>Register</button>)}

            {showRegister && (
              <div className="popup">
                <h3>Register</h3>
                <form onSubmit={(e) => { e.preventDefault(); setShowRegister(false); }}>
                  <input name="username" placeholder="Username" id='registerUser'/>
                  <input name="password" type="password" placeholder="Password" id='registerPassword' />
                  <div style={{display: 'flex', gap: '8px', marginTop: '8px'}}>
                    <button type="submit" onClick={handleRegister}>Submit</button>  
                    <button type="button" onClick={() => setShowRegister(false)}>Close</button>
                  </div>
                </form>
              </div>
            )}

          </div>
        </div>
        
      </div>
        <div className="mainContent">
          <div className="catalog">
          <cartContext.Provider value={{setCart, cart, roles, accessToken, fetchItems}}>
            {items.length > 0? items.map(itemsToDisplay): <p>Loading items...</p>}

            {(roles.includes(1984) || roles.includes(5150)) &&
            <div className='produce'>
              <h2>Add Produce</h2>
              <p>Item Name: </p><input type='text' id='newName'/>
              <p>Price: </p><input type='number' min='0' id='newPrice'/>
              <p>Stock: </p><input type='number' min='0' id='newStock'/>
              <button onClick={createProduce}>Add</button>
            </div>
            }

          </cartContext.Provider>
        </div>
        

        <aside className="sidebar">
          <h2>Shopping Cart</h2>
          {Object.entries(cart).map(cartToDisplay)}
          <hr></hr>
          total: ${Object.values(cart).reduce((total, item) => total + item.price * item.quantity, 0).toFixed(2)}
          <button className="sidebarButton" disabled={Object.keys(cart).length === 0} onClick={handleCheckout}>Checkout</button>
        </aside>
      </div>
      
    </>
      
      

    
  )
}

