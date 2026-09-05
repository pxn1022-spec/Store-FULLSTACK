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
        const res = await axios.get(`${API_URL}/products?category_id=1`);
        setProducts(res.data);
      } catch (error) {
        console.error("Lỗi lấy dữ liệu:", error);
      }
    };
    fetchProducts();
  }, []);

  // Hàm cuộn trượt nguyên 1 hàng (trượt đúng kích thước hiển thị của khung)
  const scroll = (direction) => {
    if (sliderRef.current) {
      // clientWidth chính là chiều rộng hiển thị của 1 hàng (đã bao gồm 5 item trên desktop hoặc 3 item trên mobile)
      const containerWidth = sliderRef.current.clientWidth;

      sliderRef.current.scrollBy({
        left: direction === "left" ? -containerWidth : containerWidth,
        behavior: "smooth",
      });
    }
  };

  return (
    <div className="w-full bg-gray-200 py-4">
      {/* Khung chứa giới hạn chiều rộng */}
      <div className="max-w-360  mx-auto min-h-125">
        <div className="  mb-4 transition-transform duration-500 ease-out hover:scale-105 ">
          <img
            src="https://res.cloudinary.com/lkzhlhbo/image/upload/v1786682445/unnamed_aq5cgm.webp"
            alt="Product"
            className="w-full h-20 sm:h-40 object-fill rounded-lg"
          />
        </div>
        {/* Khung chứa ảnh nền */}
        <div
          className="relative w-full h-auto bg-cover bg-center bg-no-repeat rounded-2xl overflow-hidden   p-1 sm:px-4 sm:py-2  group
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
            <div className="flex w-full items-center justify-between ">
              <a
                onClick={() => navigate("/products/1")}
                className="text-2xl sm:text-4xl font-extrabold text-[#FFC01D]  hover:text-[#84D4C7] cursor-pointer p-2"
              >
                LAPTOP
              </a>

              <a
                onClick={() => navigate("/products/1")}
                className="flex items-center gap-1 whitespace-nowrap text-white hover:text-black cursor-pointer"
              >
                Xem tất cả
                <ChevronRight size={20} />
              </a>
            </div>

            {/* Đường gạch */}
            <div className="mt-1 h-px w-full bg-white"></div>
          </div>

          {/* Danh sách sản phẩm dạng Grid responsive (Mobile 3 cột, Desktop 5 cột) hỗ trợ cuộn ngang */}
          <div
            ref={sliderRef}
            className="
              grid grid-flow-col auto-cols-[calc((100%-2*1rem)/2)] lg:auto-cols-[calc((100%-4*1rem)/5)] 
              gap-4 overflow-x-auto scroll-smooth py-2 px-1 mt-2
            "
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {products.map((item) => (
              <div key={item.id} className="w-full">
                <ProductsCard
                  id={item.id}
                  image={item.image_url}
                  brand={item.brand}
                  name={item.product_name}
                  price={
                    item.discount_percent > 0
                      ? Math.ceil(
                          (item.price * (1 - item.discount_percent / 100)) /
                            1000,
                        ) * 1000
                      : item.price
                  }
                  old_price={item.discount_percent > 0 ? item.price : null}
                  // discount={
                  //   item.discount_percent > 0 ? item.discount_percent : null
                  // }
                  // old_price={item.old_price}
                  discount={item.discount_percent}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
