
import React from 'react'

// Home-specific components moved to components/home
import HeroSection from "../components/home/HeroSection";
import Card from "../components/home/Card";
import AppointmentBooking from "../components/home/AppointmentBooking";
import BookCart from "../components/home/BookCart";
import ProductSection from "../components/home/ProductSection";
import Health from "../components/home/Health";
import OurTeam from "./info/OurTeam";
import Blog from "./blogs/Blog";
import FAQ from "./info/FAQ";
import { Helmet } from 'react-helmet-async';
import {useState,useEffect } from 'react'
import { useLanguage } from "../context/LanguageContext";


const API_URL = import.meta.env.VITE_API_URL;
const API_BASE = `${API_URL}/api/v1/site/products/homeproduct`;

export default function Home() {
  const [books, setBooks] = useState([]);
  const [products, setProducts] = useState([]);
  const [programs,setPrograms] = useState([])
  const { language } = useLanguage();

  useEffect(() => {
    const fetchHomeData = async () => {
      try {

        const response =  await fetch(`${API_BASE}?lang=${language}`);
        const data = await response.json();

        if (data.success) {
          setBooks(data.books || []);
          setProducts(data.products || []);
        }

      } catch (error) {
        console.error("Home data fetch error:", error);
      }
    };

    const fetchHomeProgramm = async() =>{
      try {

        const response =  await fetch(`${API_URL}/api/v1/site/programs/getHomeProgramm?lang=${language}`);
        const data = await response.json();
        console.log(data.data)
        setPrograms(data.data || [])
      } catch (error) {
        console.error("Home data fetch error:", error);
      }
    }

    fetchHomeProgramm()
    fetchHomeData();
  }, [language]);

  console.log(programs)
  return (
    <>
      <Helmet>
        <title>Jivan Darshan | New Diet System (NDS) | Natural Health & Wellness</title>
        <meta name="description" content="Welcome to Jivan Darshan, your trusted partner in health and wellness. Explore our range of services, products, and expert advice to lead a healthier life." />
         <link rel="canonical" href="https://jivandarshan.com/" />
      </Helmet>
      <HeroSection />
      <Card programs={programs}/>
       <BookCart books={books} />

      {/* Products Section */}
      <ProductSection products={products} />
      {/* <Health /> */}
      <OurTeam />
      {/* <AppointmentBooking /> */}
      <FAQ isPage={false} />
      <Blog isPage={false}/>
    </>
  )
}
