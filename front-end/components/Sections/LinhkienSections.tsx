import { useState, useEffect, useRef } from "react";
import axios from "axios";
import bgProducts from "../assets/media/bg-products.jpg";
import ProductsCard from "../components/Body/ProductsCard.jsx";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
const API_URL = import.meta.env.VITE_API_URL;
export default function ProductsSections() {
  const [products, setProducts] = useState([]);
  const sliderRef = useRef(null);
  const navigate = useNavigate();
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const [cpuRes, cardRes, ramRes, mainRes] = await Promise.all([
          axios.get(`${API_URL}/linhkien/random?category=CPU&limit=4`),
          axios.get(`${API_URL}/linhkien/random?category=GPU&limit=4`),
          axios.get(`${API_URL}/linhkien/random?category=RAM&limit=4`),
          axios.get(`${API_URL}/linhkien/random?category=MAIN&limit=4`),
        ]);

        setProducts([
          ...cpuRes.data,
          ...cardRes.data,
          ...ramRes.data,
          ...mainRes.data,
        ]);
      } catch (error) {
        console.error("Lỗi lấy dữ liệu:", error);
      }
    };

    fetchProducts();
  }, []);

  console.log(products);

  // Hàm cuộn trượt nguyên 1 hàng
  const scroll = (direction) => {
    if (sliderRef.current) {
      const containerWidth = sliderRef.current.clientWidth;

      sliderRef.current.scrollBy({
        left: direction === "left" ? -containerWidth : containerWidth,
        behavior: "smooth",
      });
    }
  };

  return (
    <div className="w-full bg-gray-200 ">
      {/* Khung chứa giới hạn chiều rộng */}
      <div className="max-w-360 mx-auto min-h-125">
        <div className="mb-4 transition-transform duration-500 ease-out hover:scale-105">
          <img
            src="https://res.cloudinary.com/lkzhlhbo/image/upload/v1786699560/maytinhdalat_linh-kien-may-tinh-2_aa2ao5.jpg"
            alt="Product"
            className="w-full h-30 sm:h-60 object-fill rounded-lg"
          />
        </div>

        {/* Khung chứa ảnh nền */}
        <div
          className="
            relative
            w-full
            h-auto
            bg-cover
            bg-center
            bg-no-repeat
            rounded-2xl
            overflow-hidden
            p-1 sm:px-4 sm:py-2
            group
          "
          style={{
            backgroundImage: `url(${bgProducts})`,
          }}
        >
          {/* Nút trái */}
          <button
            onClick={() => scroll("left")}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-6 opacity-0 rounded-full bg-white p-2 shadow transition-all duration-500 ease-in-out group-hover:translate-x-4 group-hover:opacity-100 hover:bg-red-400 cursor-pointer z-20"
          >
            <ChevronLeft size={30} />
          </button>

          {/* Nút phải */}
          <button
            onClick={() => scroll("right")}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-6 opacity-0 rounded-full bg-white p-2 shadow transition-all duration-500 ease-in-out group-hover:-translate-x-4 group-hover:opacity-100 hover:bg-red-400 cursor-pointer z-20"
          >
            <ChevronRight size={30} />
          </button>

          {/* Tiêu đề */}
          <div className="w-full">
            {/* Tiêu đề + Xem tất cả */}
            <div className="flex w-full items-center justify-between">
              <a
                href="#"
                className="text-2xl sm:text-4xl font-extrabold text-[#FFC01D] hover:text-[#84D4C7] p-2"
              >
                Linh Kiện Máy Tính
              </a>

              <a
                onClick={() => navigate("/products/2,3,4,5,6,7")}
                className="flex items-center gap-1 whitespace-nowrap text-white hover:text-black cursor-pointer"
              >
                Xem tất cả
                <ChevronRight size={20} />
              </a>
            </div>

            {/* Đường gạch */}
            <div className="mt-2 h-px w-full bg-white"></div>
          </div>

          {/* Danh sách sản phẩm */}
          <div
            ref={sliderRef}
            className="
              grid
              grid-flow-col
              auto-cols-[calc((100%-2*1rem)/2)]
              lg:auto-cols-[calc((100%-4*1rem)/5)]
              gap-4
              overflow-x-auto
              scroll-smooth
              py-2
              px-1
              mt-2
            "
            style={{
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
          >
            {products.map((item) => (
              <div key={item.id} className="w-full">
                <ProductsCard
                  id={item.id}
                  image={item.image_url}
                  brand={item.brand}
                  name={item.product_name}
                  price={
                    item.discount_percent
                      ? Math.ceil(
                          (item.price * (1 - item.discount_percent / 100)) /
                            1000,
                        ) * 1000
                      : item.price
                  }
                  old_price={item.price}
                  discount={
                    item.discount_percent ? item.discount_percent : null
                  }
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
