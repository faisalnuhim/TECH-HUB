import { Tab, Tabs } from "@mui/material";
import { Link as RouterLink, useLocation } from "react-router-dom";

const AdminTabs = () => {
  // الرابط الحالي يحدد أي تبويب مختار
  const { pathname } = useLocation();

  return (
    <Tabs value={pathname} sx={{ mb: 3 }}>
      <Tab label="Products" value="/admin/products" component={RouterLink} to="/admin/products" />
      <Tab label="Orders" value="/admin/orders" component={RouterLink} to="/admin/orders" />
    </Tabs>
  );
};

export default AdminTabs;
