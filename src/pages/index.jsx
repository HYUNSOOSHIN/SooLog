import * as React from "react";
import PropTypes from "prop-types";
import { Link } from "gatsby";
import Layout from "../components/layout";
import Seo from "../components/seo";

const IndexPage = () => (
    <Layout>
        <div id="container-home">
            <div className="logo-view">
                <Link className="logo" to="/resume">
                    <img src={"/images/hyunsoo.jpg"} alt="신현수 프로필 사진" />
                </Link>
            </div>
            <h1>HYUNSOOSHIN</h1>
            <p>안녕하세요. 신현수입니다.</p>
            <p className="blog-intro">연말정산, 세금 공제, 정부 지원금 정보를 쉽게 정리하고 있어요.</p>
            <a className="blog-link" href="https://blog.hyunsooshin.com">
                어금니금니의 돈 공부 보러 가기 →
            </a>
        </div>
    </Layout>
);

export default IndexPage;

export const Head = ({ location }) => <Seo title="Home" pathname={location.pathname} />;

Head.propTypes = {
    location: PropTypes.object.isRequired,
};
