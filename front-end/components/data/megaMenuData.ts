import motherboard from "../assets/media/motherboard.svg"
import powerPSU from "../assets/media/power-supply.svg"
import gpu from "../assets/media/gpu.svg"
import ups from "../assets/media/ups.png"
import fan from "../assets/media/fan.svg"
import towerPc from "../assets/media/tower-pc1.svg"
import cpu from "../assets/media/cpu.svg"
import laptop from "../assets/media/laptop.svg"
import tag from "../assets/media/tag.svg"
import kingsize from "../assets/media/king-size.svg"
import ram from "../assets/media/ram.svg"
import filter from "../assets/media/filter.svg"
import monitor from "../assets/media/monitor.svg"
import chair from "../assets/media/office-chair.svg"
import dophangiai from "../assets/media/1080.svg"
import color from "../assets/media/color.svg"
import keyboard from "../assets/media/keyboard.svg"
import connect from "../assets/media/connect.svg"
import mousepad from "../assets/media/mouse-pad.svg"
import headphone from "../assets/media/headphones.svg"
import speaker from "../assets/media/speaker.svg"
import air from "../assets/media/air-purifier.svg"
import adaptor from "../assets/media/adaptor.svg"
import joystick from "../assets/media/joystick.svg"
import accesspoint from "../assets/media/access-point.svg"
import mayin from "../assets/media/print.svg"
import phone from "../assets/media/smartphone.svg"

export interface SubmenuItem {
  name: string
}

export interface MenuItem {
  name: string
  series?: string
  submenu?: SubmenuItem[]
}

export interface MenuChild {
  id?: number
  icon: string
  title: string
  items: MenuItem[]
}

export interface MegaCategory {
  id: number
  name: string
  icon: string
  children: MenuChild[]
}

const megaMenuData: MegaCategory[] = [
  {
    id: 1,
    name: "PC GIÁ RẺ",
    icon: towerPc,
    children: [
      {
        icon: cpu,
        title: "PC GAMING",
        items: [
          { name: "Intel Core i3", series: "Core-i3" },
          { name: "Intel Core i5", series: "Core-i5" },
          { name: "Intel Core i7", series: "Core-i7" },
          { name: "Intel Core i9", series: "Core-i9" },
          { name: "Intel CoreUltra 7", series: "CoreUltra-7" },
          { name: "AMD Ryzen 5", series: "Ryzen-5" },
          { name: "AMD Ryzen 7", series: "Ryzen-7" },
          { name: "AMD Ryzen 9", series: "Ryzen-9" },
        ],
      },
      {
        icon: towerPc,
        title: "PC VĂN PHÒNG",
        items: [
          { name: "Intel Celeron" },
          { name: "Intel Pentium" },
          { name: "AMD Ryzen 3" },
        ],
      },
      {
        icon: towerPc,
        title: "WORKSTATION",
        items: [{ name: "Intel Xeon" }],
      },
    ],
  },
  // mục 2
  {
    id: 2,
    name: "LAPTOP,MACBOOK,IMAC",
    icon: laptop,
    children: [
      {
        icon: tag,
        title: "THƯƠNG HIỆU",
        items: [
          { name: "Asus" },
          { name: "MSI" },
          { name: "Acer" },
          { name: "Lenovo" },
          { name: "Dell" },
          { name: "HP" },
          { name: "Apple" },
        ],
      },
      {
        icon: laptop,
        title: "NHU CẦU",
        items: [
          { name: "Laptop Gaming" },
          { name: "Laptop Thiết Kế, Đồ hoạ" },
          { name: "Laptop Văn Phòng, Học tập" },
          { name: "Laptop Mỏng Nhẹ" },
        ],
      },
      {
        icon: cpu,
        title: "CPU - Bộ xử lý",
        items: [
          { name: "Intel Core i3" },
          { name: "Intel Core i5" },
          { name: "Intel Core i7" },
          { name: "AMD Ryzen 3" },
          { name: "AMD Ryzen 5" },
          { name: "AMD Ryzen 7" },
        ],
      },
      {
        icon: kingsize,
        title: "Kích Thước Màn Hình",
        items: [
          { name: "13,6 inch" },
          { name: "14 inch" },
          { name: "15.6 inch" },
          { name: "16 inch" },
          { name: "17,3 inch" },
        ],
      },
      {
        icon: gpu,
        title: "GPU - Card Đồ Hoạ",
        items: [
          { name: "NVIDIA GeForce GTX" },
          { name: "Apple GPU" },
          { name: "Onboard" },
        ],
      },
      {
        icon: ups,
        title: "Linh kiện Laptop",
        items: [
          { name: "Ram" },
          { name: "Quạt tản nhiệt Laptop" },
          { name: "Túi chống sốc" },
          { name: "Balo" },
        ],
      },
    ],
  },
  // mục 3
  // mục 3
  {
    id: 3,
    name: "LINH KIỆN MÁY TÍNH",
    icon: cpu,
    children: [
      {
        id: 2,
        icon: cpu,
        title: "CPU - Bộ xử lý",
        items: [
          { name: "Intel Core i3", series: "Core-i3" },
          { name: "Intel Core i5", series: "Core-i5" },
          { name: "Intel Core i7", series: "Core-i7" },
          { name: "Intel Core i9", series: "Core-i9" },
          { name: "Intel CoreUltra 7", series: "CoreUltra-7" },
          { name: "AMD Ryzen 5", series: "Ryzen-5" },
          { name: "AMD Ryzen 7", series: "Ryzen-7" },
          { name: "AMD Ryzen 9", series: "Ryzen-9" },
        ],
      },
      {
        icon: motherboard,
        title: "MAIN - Bo mạch chủ",
        items: [
          { name: "ASUS" },
          { name: "MSI" },
          { name: "Gigabyte" },
          { name: "Asrock" },
        ],
      },
      {
        icon: ram,
        title: "RAM - Bộ nhớ",
        items: [
          { name: "8GB" },
          { name: "16GB" },
          { name: "32GB" },
          { name: "64GB" },
          { name: "DDR4" },
          { name: "DDR5" },
        ],
      },
      {
        icon: powerPSU,
        title: "PSU - Nguồn điện",
        items: [
          { name: "Nguồn ANTEC" },
          { name: "Nguồn CORSAIR" },
          { name: "Nguồn Cooler Master" },
          { name: "Nguồn NZXT" },
          { name: "Nguồn Gigabyte" },
        ],
      },
      {
        icon: gpu,
        title: "GPU - Card Đồ Hoạ",
        items: [
          { name: "VGA Asus" },
          { name: "VGA Colorful" },
          { name: "VGA MSI" },
          { name: "VGA Gigabyte" },
          { name: "VGA Galax" },
        ],
      },
      {
        icon: ups,
        title: "SSD, HDD - Ổ cứng",
        items: [
          { name: "SSD" },
          { name: "HDD" },
          { name: "SSD SATA" },
          { name: "Ổ cứng di động" },
        ],
      },
      {
        icon: fan,
        title: "FAN - Quạt tản nhiệt",
        items: [{ name: "Tản nhiệt khí" }, { name: "Tản nhiệt nước" }],
      },
      {
        icon: laptop,
        title: "Linh kiện Laptop",
        items: [
          { name: "Ram" },
          { name: "Quạt tản nhiệt Laptop" },
          { name: "Túi chống sốc" },
          { name: "Balo" },
        ],
      },
    ],
  },

  // mục 4
  {
    id: 4,
    name: "MÀN HÌNH MÁY TÍNH",
    icon: monitor,
    children: [
      {
        icon: tag,
        title: "THƯƠNG HIỆU",
        items: [
          { name: "Asus" },
          { name: "MSI" },
          { name: "Acer" },
          { name: "Lenovo" },
          { name: "Dell" },
          { name: "HP" },
          { name: "Apple" },
          { name: "AOC" },
          { name: "BENQ" },
          { name: "DELL" },
          { name: "Gigabyte" },
        ],
      },
      {
        icon: monitor,
        title: "PHÂN LOẠI",
        items: [
          { name: "Màn Hình Gaming" },
          { name: "Màn Hình Đồ Hoạ" },
          { name: "Màn Hình Phổ Thông" },
          { name: "Màn Hình Cong" },
          { name: "Màn Hình Phẳng" },
        ],
      },
      {
        icon: kingsize,
        title: "Kích Cỡ Màn Hình",
        items: [
          {
            name: "18.5 inch - 20 inch",
            submenu: [{ name: "18.5 inch" }, { name: "20 inch" }],
          },
          {
            name: "21 inch - 24 inch",
            submenu: [
              { name: "21 inch" },
              { name: "22 inch" },
              { name: "23.8 inch" },
              { name: "24 inch" },
            ],
          },
          {
            name: "25 inch - 27 inch",
            submenu: [{ name: "25 inch" }, { name: "27 inch" }],
          },
          {
            name: "Trên 27 inch",
            submenu: [
              { name: "28 inch" },
              { name: "32 inch" },
              { name: "34 inch" },
              { name: "49 inch" },
            ],
          },
        ],
      },
      {
        icon: dophangiai,
        title: "Độ Phân Giải",
        items: [
          { name: "FHD 1920x1080" },
          { name: "QHD 2560x1440" },
          { name: "WQHD 3440x1440" },
          { name: "4K 3840x2160" },
        ],
      },
      {
        icon: filter,
        title: "Tần Số Quét",
        items: [
          { name: "60hz" },
          { name: "75-100hz", submenu: [{ name: "75hz" }, { name: "100hz" }] },
          {
            name: "144-165hz",
            submenu: [{ name: "144hz" }, { name: "165hz" }],
          },
          {
            name: "170-240hz",
            submenu: [{ name: "170hz" }, { name: "240hz" }],
          },
          {
            name: "250-380hz",
            submenu: [{ name: "250hz" }, { name: "380hz" }],
          },
        ],
      },
    ],
  },
  // Mục 5
  {
    id: 5,
    name: "BÀN, GHẾ GAMING",
    icon: chair,
    children: [
      {
        icon: chair,
        title: "THƯƠNG HIỆU",
        items: [
          { name: "Asus" },
          { name: "MSI" },
          { name: "Acer" },
          { name: "Lenovo" },
          { name: "Dell" },
          { name: "HP" },
          { name: "Apple" },
          { name: "AOC" },
          { name: "BENQ" },
          { name: "DELL" },
          { name: "Gigabyte" },
        ],
      },
      {
        icon: chair,
        title: "GHẾ CÔNG THÁI HỌC",
        items: [{ name: "E-Dra" }, { name: "Warrior" }, { name: "UPGEN" }],
      },
      {
        icon: kingsize,
        title: "BÀN GAMING",
        items: [
          { name: "Bàn gaming DXRacer" },
          { name: "Bàn gaming E-Dra" },
          { name: "Bàn gaming Warrior" },
        ],
      },
      {
        icon: color,
        title: "MÀU SẮC",
        items: [
          { name: "Đen" },
          { name: "Xám" },
          { name: "Đỏ" },
          { name: "Hồng" },
          { name: "Đen/Trắng" },
        ],
      },
    ],
  },
  // Mục 6
  {
    id: 6,
    name: "BÀN PHÍM",
    icon: keyboard,
    children: [
      {
        icon: tag,
        title: "THƯƠNG HIỆU",
        items: [
          { name: "Logitech" },
          { name: "Asus" },
          { name: "E-Dra" },
          { name: "Razer" },
          { name: "Cosair" },
        ],
      },
      {
        icon: tag,
        title: "KIỂU SWITCH",
        items: [
          { name: "Blue Switch" },
          { name: "Red Switch" },
          { name: "Brown Switch" },
        ],
      },
      {
        icon: filter,
        title: "PHÂN LOẠI",
        items: [
          { name: "Bàn phím cơ" },
          { name: "Bàn phím giả cơ" },
          { name: "Bàn phím văn phòng" },
        ],
      },
      {
        icon: connect,
        title: "KIỂU KẾT NỐI",
        items: [{ name: "Có dây" }, { name: "Không dây" }],
      },
    ],
  },
  // Mục 7
  {
    id: 7,
    name: "Chuột,Lót Chuột",
    icon: mousepad,
    children: [
      {
        icon: tag,
        title: "THƯƠNG HIỆU",
        items: [
          { name: "Logitech" },
          { name: "Asus" },
          { name: "E-Dra" },
          { name: "Razer" },
          { name: "Cosair" },
        ],
      },
      {
        icon: mousepad,
        title: "PAD-LÓT CHUỘT",
        items: [
          { name: "PAD Logitech" },
          { name: "PAD Asus" },
          { name: "PAD Aula" },
          { name: "PAD SteelSeries" },
          { name: "PAD Razer" },
        ],
      },
      {
        icon: connect,
        title: "KIỂU KẾT NỐI",
        items: [{ name: "Có dây" }, { name: "Không dây" }],
      },
    ],
  },
  // Mục 8
  {
    id: 8,
    name: "TAI NGHE,LOA,MICRO",
    icon: headphone,
    children: [
      {
        icon: tag,
        title: "TAI NGHE",
        items: [
          { name: "Logitech" },
          { name: "Asus" },
          { name: "E-Dra" },
          { name: "Razer" },
          { name: "Cosair" },
        ],
      },

      {
        icon: connect,
        title: "KIỂU KẾT NỐI",
        items: [
          { name: "Có dây" },
          { name: "Không dây" },
          { name: "JACK USB" },
          { name: "JACK 3.5mm" },
        ],
      },
      {
        icon: speaker,
        title: "LOA",
        items: [
          { name: "Logitech" },
          { name: "Asus" },
          { name: "E-Dra" },
          { name: "Razer" },
          { name: "Cosair" },
        ],
      },
      {
        icon: filter,
        title: "PHÂN LOẠI",
        items: [
          { name: "Loa Bluetooth" },
          { name: "Loa di động" },
          { name: "Loa Mini" },
        ],
      },
    ],
  },
  // Mục 9
  {
    id: 9,
    name: "THIẾT BỊ CHƠI GAME",
    icon: joystick,
    children: [
      {
        icon: tag,
        title: "THƯƠNG HIỆU",
        items: [
          { name: "Logitech" },
          { name: "Asus" },
          { name: "E-Dra" },
          { name: "Razer" },
          { name: "Cosair" },
        ],
      },
    ],
  },
  // Mục 10
  {
    id: 10,
    name: "PHỤ KIỆN CHÍNH HÃNG",
    icon: adaptor,
    children: [
      {
        icon: tag,
        title: "THƯƠNG HIỆU",
        items: [
          { name: "Logitech" },
          { name: "Asus" },
          { name: "E-Dra" },
          { name: "Razer" },
          { name: "Cosair" },
        ],
      },
    ],
  },
  // Mục 11
  {
    id: 11,
    name: "THIẾT BỊ MẠNG",
    icon: accesspoint,
    children: [
      {
        icon: tag,
        title: "THƯƠNG HIỆU",
        items: [
          { name: "Logitech" },
          { name: "Asus" },
          { name: "E-Dra" },
          { name: "Razer" },
          { name: "Cosair" },
        ],
      },
    ],
  },
  // Mục 12
  {
    id: 12,
    name: "PHẦN MỀM, THIẾT BỊ VĂN PHÒNG",
    icon: mayin,
    children: [
      {
        icon: tag,
        title: "THƯƠNG HIỆU",
        items: [
          { name: "Logitech" },
          { name: "Asus" },
          { name: "E-Dra" },
          { name: "Razer" },
          { name: "Cosair" },
        ],
      },
    ],
  },
  // Mục 13
  {
    id: 13,
    name: "GIA DỤNG, THIẾT BỊ THÔNG MINH",
    icon: air,
    children: [
      {
        icon: tag,
        title: "THƯƠNG HIỆU",
        items: [
          { name: "Logitech" },
          { name: "Asus" },
          { name: "E-Dra" },
          { name: "Razer" },
          { name: "Cosair" },
        ],
      },
    ],
  },
  // Mục 14
  {
    id: 14,
    name: "ĐIỆN THOẠI, ĐỒNG HỒ",
    icon: phone,
    children: [
      {
        icon: tag,
        title: "THƯƠNG HIỆU",
        items: [
          { name: "Logitech" },
          { name: "Asus" },
          { name: "E-Dra" },
          { name: "Razer" },
          { name: "Cosair" },
        ],
      },
    ],
  },
]

export default megaMenuData
