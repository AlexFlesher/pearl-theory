--
-- PostgreSQL database dump
--

\restrict MjUpAJcQZ9932RWWXALfbQtNPi6IbYZ3Dn2nMghgq6lX4z2azAEbWvoySGSSGVr

-- Dumped from database version 17.9
-- Dumped by pg_dump version 18.6

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: customers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.customers (
    cus_id integer NOT NULL,
    cus_lname character varying,
    cus_fname character varying
);


--
-- Name: dailyspin; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.dailyspin (
    googleuserid character varying(255) NOT NULL,
    spindate date NOT NULL,
    discountpercent integer NOT NULL,
    discountcode character varying(50) NOT NULL,
    redeemed boolean DEFAULT false NOT NULL,
    CONSTRAINT dailyspin_discountpercent_check CHECK ((discountpercent = ANY (ARRAY[5, 10, 15, 20, 50])))
);


--
-- Name: employee; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.employee (
    employeeid integer NOT NULL,
    employeename character varying(100) NOT NULL,
    role character varying(50) NOT NULL,
    currentstatus character varying(50) NOT NULL,
    pin integer,
    email character varying(255)
);


--
-- Name: ingredient; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ingredient (
    ingredientid integer NOT NULL,
    ingredientname character varying(100) NOT NULL,
    quantityavailable numeric(10,2) NOT NULL,
    reorderamount numeric(10,2) NOT NULL,
    unitofmeasure character varying(50) NOT NULL
);


--
-- Name: menuitem; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.menuitem (
    itemid integer NOT NULL,
    itemname character varying(100) NOT NULL,
    price numeric(10,2) NOT NULL,
    category character varying(50),
    availabilitystatus boolean NOT NULL
);


--
-- Name: menuitemingredient; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.menuitemingredient (
    itemid integer NOT NULL,
    ingredientid integer NOT NULL,
    amountrequired numeric(10,2) NOT NULL
);


--
-- Name: menuitemmodifier; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.menuitemmodifier (
    itemid integer NOT NULL,
    modifierid integer NOT NULL
);


--
-- Name: modifier; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.modifier (
    modifierid integer NOT NULL,
    modifiername character varying(100) NOT NULL,
    category character varying(50),
    additionalcost numeric(10,2) NOT NULL,
    amountused numeric(10,2),
    measurement character varying(50),
    availability boolean NOT NULL
);


--
-- Name: orderitem; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.orderitem (
    orderitemid integer NOT NULL,
    orderid integer NOT NULL,
    itemid integer NOT NULL,
    amountpurchased integer NOT NULL,
    price numeric(10,2) NOT NULL,
    modifications text
);


--
-- Name: orders; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.orders (
    orderid integer NOT NULL,
    "timestamp" timestamp without time zone NOT NULL,
    orderstatus character varying(50) NOT NULL,
    totalprice numeric(10,2) NOT NULL,
    processedbyemployee integer,
    ordersource character varying(20) DEFAULT 'Unknown'::character varying NOT NULL,
    cashiername text,
    CONSTRAINT orders_ordersource_check CHECK (((ordersource)::text = ANY ((ARRAY['Kiosk'::character varying, 'Cashier'::character varying, 'Unknown'::character varying])::text[])))
);


--
-- Name: customers customers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.customers
    ADD CONSTRAINT customers_pkey PRIMARY KEY (cus_id);


--
-- Name: dailyspin dailyspin_discountcode_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dailyspin
    ADD CONSTRAINT dailyspin_discountcode_key UNIQUE (discountcode);


--
-- Name: dailyspin dailyspin_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dailyspin
    ADD CONSTRAINT dailyspin_pkey PRIMARY KEY (googleuserid, spindate);


--
-- Name: employee employee_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.employee
    ADD CONSTRAINT employee_pkey PRIMARY KEY (employeeid);


--
-- Name: ingredient ingredient_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ingredient
    ADD CONSTRAINT ingredient_pkey PRIMARY KEY (ingredientid);


--
-- Name: menuitem menuitem_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.menuitem
    ADD CONSTRAINT menuitem_pkey PRIMARY KEY (itemid);


--
-- Name: menuitemingredient menuitemingredient_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.menuitemingredient
    ADD CONSTRAINT menuitemingredient_pkey PRIMARY KEY (itemid, ingredientid);


--
-- Name: menuitemmodifier menuitemmodifier_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.menuitemmodifier
    ADD CONSTRAINT menuitemmodifier_pkey PRIMARY KEY (itemid, modifierid);


--
-- Name: modifier modifier_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.modifier
    ADD CONSTRAINT modifier_pkey PRIMARY KEY (modifierid);


--
-- Name: orderitem orderitem_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orderitem
    ADD CONSTRAINT orderitem_pkey PRIMARY KEY (orderitemid);


--
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (orderid);


--
-- Name: employee_email_unique; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX employee_email_unique ON public.employee USING btree (lower((email)::text));


--
-- Name: menuitemingredient menuitemingredient_ingredientid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.menuitemingredient
    ADD CONSTRAINT menuitemingredient_ingredientid_fkey FOREIGN KEY (ingredientid) REFERENCES public.ingredient(ingredientid);


--
-- Name: menuitemingredient menuitemingredient_itemid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.menuitemingredient
    ADD CONSTRAINT menuitemingredient_itemid_fkey FOREIGN KEY (itemid) REFERENCES public.menuitem(itemid);


--
-- Name: menuitemmodifier menuitemmodifier_itemid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.menuitemmodifier
    ADD CONSTRAINT menuitemmodifier_itemid_fkey FOREIGN KEY (itemid) REFERENCES public.menuitem(itemid);


--
-- Name: menuitemmodifier menuitemmodifier_modifierid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.menuitemmodifier
    ADD CONSTRAINT menuitemmodifier_modifierid_fkey FOREIGN KEY (modifierid) REFERENCES public.modifier(modifierid);


--
-- Name: orderitem orderitem_itemid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orderitem
    ADD CONSTRAINT orderitem_itemid_fkey FOREIGN KEY (itemid) REFERENCES public.menuitem(itemid);


--
-- Name: orderitem orderitem_orderid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orderitem
    ADD CONSTRAINT orderitem_orderid_fkey FOREIGN KEY (orderid) REFERENCES public.orders(orderid);


--
-- Name: orders orders_processedbyemployee_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_processedbyemployee_fkey FOREIGN KEY (processedbyemployee) REFERENCES public.employee(employeeid);


--
-- PostgreSQL database dump complete
--

\unrestrict MjUpAJcQZ9932RWWXALfbQtNPi6IbYZ3Dn2nMghgq6lX4z2azAEbWvoySGSSGVr

