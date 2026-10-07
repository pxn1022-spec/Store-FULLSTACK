import BannerPlus from "@/components/Body/BannerPlus"
import BannerSlider from "@/components/Body/BannerSlider"
import BannerUnder from "@/components/Body/BannerUnder"
import MegaMenu from "@/components/SideBar/MegaMenu"
import LaptopsSections from "@/components/Sections/LaptopsSections"
import LinhkienSections from "@/components/Sections/LinhkienSections"

export default function Page() {
  return (
    <>
      <div>
        <div className="mx-auto mt-2 flex max-w-360 gap-1">
          <MegaMenu />
          <BannerSlider />
        </div>
        <div className="mx-auto mt-3 max-w-360">
          <BannerUnder />
          <BannerPlus />
        </div>
        <div>
          <LaptopsSections />
          <LinhkienSections />
        </div>
      </div>
    </>
  )
}
