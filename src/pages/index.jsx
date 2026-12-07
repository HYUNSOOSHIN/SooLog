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
            <p className="blog-intro">돈 관리와 재테크 이야기를 블로그에 기록하고 있어요.</p>
            <a className="blog-link" href="https://blog.hyunsooshin.com">
                블로그 글 보러 가기 →
            </a>
        </div>
    </Layout>
);

export default IndexPage;

export const Head = ({ location }) => <Seo title="Home" pathname={location.pathname} />;

Head.propTypes = {
    location: PropTypes.object.isRequired,
};
