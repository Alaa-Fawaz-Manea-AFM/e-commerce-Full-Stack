import { DataActions } from "@/actions/dataActions";
import { Filter, ProductDiv } from "@/components";
import BtnPaginations from "@/components/BtnPaginations";
import { IProductAndMeta, ISearchParams } from "@/types";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Products",
  description: "Ecommerce Products Page",
};

type IProps = {
  searchParams: Promise<ISearchParams>;
};

const AllProducts = async ({ searchParams }: IProps) => {
  const {
    page = 1,
    minPrice = 0,
    maxPrice = 0,
    search,
    categoryId,
  } = await searchParams;

  const apiurl = `products?page=${page}${search ? `&search=${search}` : ""}${categoryId ? `&categoryId=${categoryId}` : ""}${minPrice || maxPrice ? `&minPrice=${minPrice}&maxPrice=${maxPrice}` : ""}`;
  let products: IProductAndMeta;
  try {
    const result = await DataActions("get", apiurl);
    products = result?.data;
  } catch {
    throw new Error("Failed to fetch products");
  }

  return (
    <div className="mt-28">
      <div className="w-150 max-ss:w-[85%] mx-auto">
        <Filter />
      </div>

      <div className="my-10 mx-auto overflow-hidden w-full">
        <div className="flex flex-wrap gap-5 justify-center">
          {products?.products?.length === 0 ? (
            <p className="dark:text-white">
              There are no products with this name{" "}
              <b className="text-custom-green">{search || categoryId}</b>
            </p>
          ) : (
            ""
          )}
          {products?.products?.map((prod) => (
            <div key={prod.id}>
              <ProductDiv prod={prod} />
            </div>
          ))}
        </div>
        <BtnPaginations
          totalPage={products?.meta?.totalPages || 0}
          page={page}
          search={search}
          categoryId={categoryId}
          minPrice={minPrice}
          maxPrice={maxPrice}
        />
      </div>
    </div>
  );
};

export default AllProducts;
