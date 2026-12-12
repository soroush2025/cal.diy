import { _generateMetadata, getTranslate } from "app/_utils";

export const generateMetadata = async () =>
  await _generateMetadata(
    (t) => t("admin"),
    () => "",
    undefined,
    undefined,
    "/settings/admin"
  );

const Page = async () => {
  const t = await getTranslate();
  return <h1>{t("admin")}</h1>;
};
export default Page;
