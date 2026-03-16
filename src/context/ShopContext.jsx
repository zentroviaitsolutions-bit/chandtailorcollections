"use client"

import { createContext, useContext, useState } from "react"

const ShopContext = createContext()

export function ShopProvider({ children }) {
  const [cart, setCart] = useState([])
  const [wishlist, setWishlist] = useState([])

  // ADD TO CART (handles size + color)
  const addToCart = (product, replace = false) => {
    if (replace) {
      setCart([{ ...product, quantity: 1 }])
      return
    }

    const exists = cart.find(
      (item) =>
        item.id === product.id &&
        item.selectedSize === product.selectedSize &&
        item.selectedColor === product.selectedColor
    ) 

    if (exists) {
      setCart(
        cart.map((item) =>
          item.id === product.id &&
          item.selectedSize === product.selectedSize &&
          item.selectedColor === product.selectedColor
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      )
    } else {
      setCart([...cart, { ...product, quantity: 1 }])
    }
  }

  const removeFromCart = (id, size, color) => {
    setCart(
      cart.filter(
        (item) =>
          !(item.id === id && item.selectedSize === size && item.selectedColor === color)
      )
    )
  }

  const toggleWishlist = (product) => {
    const exists = wishlist.find((item) => item.id === product.id)
    if (exists) {
      setWishlist(wishlist.filter((item) => item.id !== product.id))
    } else {
      setWishlist([...wishlist, product])
    }
  }

  return (
    <ShopContext.Provider
      value={{
        cart,
        wishlist,
        addToCart,
        removeFromCart,
        toggleWishlist,
      }}
    >
      {children}
    </ShopContext.Provider>
  )
}

export const useShop = () => useContext(ShopContext)
