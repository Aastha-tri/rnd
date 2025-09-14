
const Footer = () => {
  return (
    <footer className="border-t bg-white py-8">
      <div className="container mx-auto px-4">
        <div className="text-center">
          <p className="text-slate-500 text-sm">
            Network3 is a smart contract vulnerability checker. 
            This tool is for educational purposes only and does not guarantee bug-free code.
          </p>
          <p className="text-slate-400 text-xs mt-2">
            © {new Date().getFullYear()} Network3. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
