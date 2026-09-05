import fb from "../assets/media/social_icon-fb.png"

import zalo from "../assets/media/social_icon-zalo.png"
import ig from "../assets/media/social_icon-ig.png"
import tk from "../assets/media/social_icon-tk.png"
import yt from "../assets/media/social_icon-yt.png"

import lc from "../assets/media/footer/icon_local11.png"
import call from "../assets/media/footer/call-60.png"
import mail from "../assets/media/footer/mail-60.png"
import clock from "../assets/media/footer/clock--v1.png"

// last
import money from "../assets/media/footer/icons8-money-bag-48.png"
import creditCard from "../assets/media/footer/icon-thanh-toan.png"
import shield from "../assets/media/footer/icon-bao-hanh.png"
import lock from "../assets/media/footer/icons8-lock-48.png"
import update from "../assets/media/footer/icons8-available-updates-48.png"
import user from "../assets/media/footer/icons8-user-48.png"
import ship from "../assets/media/footer/icons8-shipped-48.png"

import bocongthuong from "../assets/media/footer/logo-da-thong-bao-bo-cong-thuong.png"
import dmca from "../assets/media/footer/dmca-badge.png"
import Image from "next/image"

export default function LastFooter() {
  const aboutInfo = [
    {
      icon: clock,
      title: "Giờ làm việc:",
      value: "08:00 - 21:30",
    },
    {
      icon: call,
      title: "Hotline:",
      value: "1900 571 269",
    },
    {
      icon: mail,
      title: "Liên hệ báo giá:",
      value: "sales@pxn1022.com",
    },
  ]

  const socials = [
    {
      icon: fb,
      href: "https://www.facebook.com/",
      alt: "Facebook",
    },
    {
      icon: zalo,
      href: "https://zalo.me/",
      alt: "Zalo",
    },
    {
      icon: tk,
      href: "https://www.tiktok.com/",
      alt: "TikTok",
    },
    {
      icon: yt,
      href: "https://www.youtube.com/",
      alt: "YouTube",
    },
    {
      icon: ig,
      href: "https://www.instagram.com/",
      alt: "Instagram",
    },
  ]

  const addresses = [
    {
      icon: lc,
      text: "Showroom Cần Thơ: ",
      address: "47C Đ. 3/2, Ninh Kiều, TP. Cần Thơ",
    },
    {
      icon: lc,
      text: "V.P Cần Thơ: ",
      address: "38 Võ Nguyên Giáp, Hưng Phú, TP. Cần Thơ",
    },
    {
      icon: lc,
      text: "V.P Cần Thơ: ",
      address: "60-62 Đ. Lê Bình, Tân An, TP. Cần Thơ",
    },
    {
      icon: lc,
      text: "V.P HCM: ",
      address: "38/23 Tân Cảng, P. 25, Q. Bình Thạnh, TP. HCM",
    },
  ]

  const policies = [
    {
      icon: money,
      text: "Chính sách trả góp",
    },
    {
      icon: creditCard,
      text: "Chính sách thanh toán",
    },
    {
      icon: shield,
      text: "Chính sách bảo hành",
    },
    {
      icon: lock,
      text: "Chính sách bảo mật",
    },
    {
      icon: update,
      text: "Chính sách đổi trả",
    },
    {
      icon: ship,
      text: "Chính sách vận chuyển",
    },
    {
      icon: user,
      text: "Thỏa thuận sử dụng",
    },
  ]

  return (
    <footer className="mt-8 w-full bg-black text-white">
      {/* --- DESKTOP LAYOUT (Hidden on Mobile) --- */}
      <div className="mx-auto hidden max-w-360 grid-cols-4 gap-12 px-6 pt-10 pb-10 xl:grid">
        {/* Logo */}
        <div className="flex items-start justify-start">
          <div className="flex h-80 w-80 items-center justify-center bg-red-800 font-bold text-black">
            Logo
          </div>
        </div>

        {/* Về chúng tôi */}
        <div>
          <h2 className="text-xl font-bold uppercase">Về chúng tôi</h2>
          <div className="mt-3 mb-8 h-1 w-20 bg-red-600"></div>

          <div className="space-y-4">
            {aboutInfo.map((item, index) => (
              <div key={index} className="flex gap-4">
                <Image
                  src={item.icon}
                  alt=""

                  className="mt-1 h-6 w-6 object-contain"
                />
                <div>
                  <p>{item.title}</p>
                  <p className="font-semibold text-orange-500">{item.value}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-4">
            {socials.map((social, index) => (
              <a
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                key={index}
              >
                <Image
                  src={social.icon}
                  alt={social.alt}
                  className="h-10 w-10 cursor-pointer transition hover:scale-110"
                />
              </a>
            ))}
          </div>
        </div>

        {/* Công ty */}
        <div>
          <h2 className="text-xl leading-snug font-bold uppercase">
            Công ty cổ phần đầu tư và công nghệ
          </h2>

          <p className="mt-6 text-base font-semibold">
            Giấy ĐKKD số 1801443 do Sở KH&ĐT TP. Cần Thơ cấp ngày 19/07/2018
          </p>

          <div className="mt-8 space-y-4">
            {addresses.map((item, index) => (
              <div key={index} className="flex items-start gap-4">
                <Image
                  src={item.icon}
                  alt=""
                  className="mt-1 h-6 w-6 flex-shrink-0 object-contain"
                />
                <span className="text-white">
                  {item.text}
                  <span className="text-orange-500">{item.address}</span>
                </span>
              </div>
            ))}
          </div>

          {/* Khung chứa 2 logo: Sử dụng items-center để căn thẳng hàng ngang */}
          <div className="mt-10 flex items-center gap-4">
            <Image
              src={bocongthuong}
              alt="Đã thông báo Bộ Công Thương"
              loading="eager"
              /* Set h-10 (40px) và w-auto để 2 logo bằng chiều cao nhau mà không bị méo */
              className="h-10 w-auto object-contain"
            />
            <Image
              src={dmca}
              alt="DMCA Protected"
              loading="eager"
              /* Cùng chiều cao h-10 (40px) với logo trên */
              className="h-10 w-auto object-contain"
            />
          </div>
        </div>

        {/* Thông tin khác */}
        <div>
          <h2 className="text-xl font-bold uppercase">Thông tin khác</h2>
          <div className="mt-3 mb-8 h-1 w-20 bg-red-600"></div>

          <ul className="space-y-5">
            {policies.map((item, index) => (
              <li key={index} className="flex items-center gap-4">
                <Image
                  src={item.icon}
                  alt=""
                  className="h-6 w-6 flex-shrink-0 object-contain"
                />
                <a
                  href="#"
                  className="text-orange-500 underline-offset-4 hover:underline"
                >
                  {item.text}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* --- MOBILE LAYOUT (Hidden on Desktop) --- */}
      <div className="mx-auto block max-w-md px-6 py-8 xl:hidden">
        {/* 1. Logo */}
        <div className="mb-6 flex justify-center">
          <div className="flex h-32 w-32 items-center justify-center bg-red-800 text-xl font-bold text-black">
            Logo
          </div>
        </div>

        {/* 2. Social Icons */}
        <div className="mb-8 flex items-center justify-center gap-4">
          {socials.map((social, index) => (
            <a
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              key={index}
            >
              <Image
                src={social.icon}
                alt={social.alt}
                className="h-10 w-10 object-contain"
              />
            </a>
          ))}
        </div>

        {/* 3. VỀ CHÚNG TÔI */}
        <div className="mb-6 text-center">
          <h2 className="text-2xl font-bold tracking-wider uppercase">
            VỀ CHÚNG TÔI
          </h2>
          <div className="mx-auto mt-2 h-1 w-16 bg-red-600"></div>
        </div>

        {/* 4. Thông tin liên hệ */}
        <div className="mb-8 space-y-3 text-sm md:text-base">
          {aboutInfo.map((item, index) => (
            <div key={index} className="flex items-center gap-3">
              <Image
                src={item.icon}
                alt=""
                className="h-5 w-5 flex-shrink-0 object-contain"
              />
              <p>
                <span>{item.title} </span>
                <span className="font-semibold text-orange-500">
                  {item.value}
                </span>
              </p>
            </div>
          ))}
        </div>

        {/* 5. Địa chỉ Showroom / Chi nhánh */}
        <div className="mb-10 space-y-4 text-sm md:text-base">
          {addresses.map((item, index) => (
            <div key={index} className="flex items-start gap-3">
              <Image
                src={item.icon}
                alt=""
                className="mt-0.5 h-5 w-5 flex-shrink-0 object-contain"
              />
              <p>
                <span className="font-semibold">{item.text}</span>
                <span className="text-orange-500">{item.address}</span>
              </p>
            </div>
          ))}
        </div>

        {/* 6. THÔNG TIN KHÁC */}
        <div className="mb-6 text-center">
          <h2 className="text-2xl font-bold tracking-wider uppercase">
            THÔNG TIN KHÁC
          </h2>
          <div className="mx-auto mt-2 h-1 w-16 bg-red-600"></div>
        </div>

        {/* 7. Grid 2 cột: Chính sách & Chứng nhận */}
        <div className="grid grid-cols-2 items-center gap-4">
          {/* Cột trái: Chính sách */}
          <ul className="space-y-4 text-xs md:text-sm">
            {policies.map((item, index) => (
              <li key={index} className="flex items-center gap-2">
                <Image
                  src={item.icon}
                  alt=""
                  className="h-5 w-5 flex-shrink-0 object-contain"
                />
                <a href="#" className="hover:underline">
                  {item.text}
                </a>
              </li>
            ))}
          </ul>

          {/* Cột phải: Logo Bộ Công Thương & DMCA Mobile*/}
          <div className="flex flex-col items-center justify-center gap-4">
            <Image
              src={bocongthuong}
              alt="Đã thông báo Bộ Công Thương"
              width={600}
              height={227}

              className="h-auto w-auto object-cover"
            />
            <Image
              src={dmca}
              alt="DMCA Protected"

              className="h-auto w-auto object-contain"
            />
          </div>
        </div>
      </div>
    </footer>
  )
}
