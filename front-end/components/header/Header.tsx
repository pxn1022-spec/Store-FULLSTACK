"use client"
import { useEffect, useState } from "react"
import BannerKM from "./BannerKM"
import Cart from "./Cart"
import Logo from "./Logo"
import Navbar from "./Navbar"
import Search from "./Search"
import SearchMobile from "./SearchMobile"
import Users from "./Users"
import BaGachMoBile from "./BaGachMoblie"
import SearchBar from "./Search"
import TogglerLightDark from "./ThemeToggler"

export default function Header() {
  const [open, setOpen] = useState(false)
  const [isScroll, setIsScroll] = useState(false)
  useEffect(() => {
    const handleScroll = () => {
      setIsScroll(window.scrollY > 20)
    }

    window.addEventListener("scroll", handleScroll)

    return () => {
      window.removeEventListener("scroll", handleScroll)
    }
  }, [])
  return (
    <>
      <BannerKM />
      <header
        className={`sticky top-0 z-50 w-full shadow-lg transition-all duration-300 ${
          isScroll ? "bg-background/80 backdrop-blur-md" : "bg-background"
        }`}
      >
        <div className="mx-auto flex max-w-360 items-center justify-between gap-2 px-4 py-2">
          <BaGachMoBile />
          <Logo />
          <SearchBar />
          <Users />
          <Cart />
          <TogglerLightDark />
        </div>

        <Navbar open={open} setOpen={setOpen} />

        <SearchMobile />
      </header>
    </>
  )
}
