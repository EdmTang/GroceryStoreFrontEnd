import { useState, createContext, useEffect } from 'react';
import './App.css';
import Produce from './produce.jsx';
import apiRequest from './apiRequest.jsx';

export const cartContext = createContext()


export default function App() {
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const STOCK_API = 'http://localhost:9950/inventory';
  const REGISTER_API = 'http://localhost:9950/register';
  const LOGIN_API = 'http://localhost:9950/auth';
  const LOGOUT_API = 'http://localhost:9950/logout';
  const [count, setCount] = useState(0);
  const [cart, setCart] = useState({});
  const [fetchError, setFetchError] = useState(null);
  const [loggedIn, setLoggedIn] = useState(false);
  const [userName, setUserName] = useState();
  const [items, setItems] = useState([
  { price: 1, name: 'Apple' },
  { price: 2, name: 'Banana' },
  { price: 3, name: 'Orange' },
  { price: 4, name: 'Grapes' },
  { price: 5, name: 'Watermelon' },
  { price: 6, name: 'Pineapple' },
  { price: 7, name: 'Strawberry' },
  { price: 8, name: 'Blueberry' },
  { price: 9, name: 'Mango' },
  { price: 10, name: 'Peach' }
  ])

  useEffect(() => {

    const fetchItems = async () => {
      try {
        const response = await fetch(STOCK_API);
        if(!response.ok) throw Error('Did not receive expected data');
        const listItems = await response.json();
        console.log(listItems);
        setItems(listItems);
        setFetchError(null);
      } catch (err) {
        setFetchError(err.message);
      }
    };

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
            <p>
              Quantity: {item.quantity}
            </p>
            <p>
            ${(item.price * item.quantity).toFixed(2)}
            </p>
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
      body: JSON.stringify({'user': user, 'pwd': pwd})
    }
    const result = await apiRequest(LOGIN_API, postOptions);
    if(result) {
      setFetchError(result);
    }
    else{
      setUserName(user);
      setLoggedIn(true);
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
      body: JSON.stringify({'user': user, 'pwd': pwd})
    }
    const result = await apiRequest(REGISTER_API, postOptions);
    if(result) {
      setFetchError(result);
    }
    else{
      setUserName(user);
      setLoggedIn(true);
    }
  }

  function handleLogout() {
    const postOptions = {
      method: 'GET'
    }
    const result = apiRequest(LOGOUT_API, postOptions);
    setLoggedIn(false);
  }
  
  function handleCheckout() {
    alert(`Thank you for your purchase of $${Object.values(cart).reduce((total, item) => total + item.price * item.quantity, 0).toFixed(2)}!`);
    setCart({});
  }

  return (
    <>
      <div className="titleContainer">
        <h1 className="title"> Super Golden Supermarket</h1>
        <div className="loginRegister"> 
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
          <cartContext.Provider value={{setCart, cart}}>
            {items.map(itemsToDisplay)}
          </cartContext.Provider>
        </div>
        

        <aside className="sidebar">
          <h2>Shopping Cart</h2>
          {Object.entries(cart).map(cartToDisplay)}
          <hr></hr>
          total: ${Object.values(cart).reduce((total, item) => total + item.price * item.quantity, 0).toFixed(2)}
          <button className="sidebarButton" onClick={handleCheckout}>Checkout</button>
        </aside>
      </div>
      
    </>
      
      

    
  )
}

